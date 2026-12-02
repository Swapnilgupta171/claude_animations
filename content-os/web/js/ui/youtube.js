// Schedule on YouTube: the confirm-and-upload flow, moving and unscheduling a video that is already on
// YouTube, "Check YouTube", the card section and the "YouTube accounts" dialog.
// Tokens never reach this code; the server only reports names and flags.

import * as api from '../api.js';
import { getItem, notify, refresh, adoptFull, applyReply, channels, channelName, platformTz } from '../state.js';
import { onClick } from './actions.js';
import { icon } from './icons.js';
import { showModal, modalHead, confirmBox } from './modal.js';
import { toast } from './toast.js';
import { patchPost, askTime, tickPost, openPath, hooks } from '../ops.js';
import { dual, full, ms, nowMs } from '../time.js';
import { esc, safeUrl, enc } from '../util.js';
import { ytEnabled, onYouTube, scheduleBlock, MIN_LEAD_MS } from './ytstate.js';

export { ytEnabled };

const Y = { status: null, sig: '', jobs: {}, timers: new Map(), checked: new Set(), accounts: null };
const RUNNING = ['queued', 'uploading', 'processing'];
const IST = 'Asia/Kolkata';
const NY = 'America/New_York';
const RECONNECT = 'Reconnect once to allow moving videos on YouTube.';
const MANUAL_LINK = 'I already scheduled it in YouTube Studio';
export const ytJob = (id) => Y.jobs[id] || null;

// ---------- status ----------
export async function loadStatus() {
  try {
    const r = await api.ytStatus();
    const sig = JSON.stringify(r.channels);
    if (sig === Y.sig) return;
    Y.sig = sig;
    Y.status = r.channels;
    renderAccounts();
    notify();
  } catch { /* the rest of the app shows its own connection error */ }
}
loadStatus();
window.addEventListener('focus', loadStatus);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadStatus(); });

// ---------- progress ----------
function track(id) {
  if (Y.timers.has(id)) return;
  const tick = async () => {
    let p;
    try { p = (await api.ytProgress(id)).progress; } catch { return; }
    const prev = Y.jobs[id];
    Y.jobs[id] = p;
    if (!RUNNING.includes(p.state)) {
      clearInterval(Y.timers.get(id));
      Y.timers.delete(id);
      if (prev && RUNNING.includes(prev.state)) await finished(id, p);
    }
    notify();
  };
  Y.timers.set(id, setInterval(tick, 1500));
}

async function finished(id, p) {
  if (p.state === 'done') {
    await refresh({ force: true });
    const item = getItem(id);
    const url = item && item.posts.youtube && safeUrl(item.posts.youtube.url);
    toast(url ? `Uploaded and scheduled on YouTube: ${url}` : 'Uploaded and scheduled on YouTube');
    if (p.warning) toast(p.warning, 'error');
    if (p.write_back_warning) toast(p.write_back_warning, 'error');
  } else if (p.state === 'failed') {
    toast(p.message || 'The upload failed.', 'error');
  }
}

/** Called when a card opens: pick up an upload that is already running (the page was reloaded). */
export function checkJob(id, platform) {
  if (platform !== 'youtube' || Y.checked.has(id) || api.sample) return;
  Y.checked.add(id);
  api.ytProgress(id).then((r) => {
    if (r.progress && RUNNING.includes(r.progress.state)) { Y.jobs[id] = r.progress; track(id); notify(); }
  }).catch(() => {});
}

// ---------- the card section ----------
const pct = (p) => (p.total ? Math.min(100, Math.floor((p.sent / p.total) * 100)) : 0);

function bar(p) {
  const finishing = p.state === 'processing';
  const n = finishing ? 100 : pct(p);
  const word = finishing ? 'Uploaded. Finishing on YouTube…' : p.state === 'queued' ? 'Waiting to start…' : `Uploading ${n}%`;
  const extra = p.state === 'uploading' && p.message && p.message !== 'Uploading to YouTube.' ? ` · ${esc(p.message)}` : '';
  return `<div class="yt-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="Upload progress">
      <div class="yt-track"><i style="width:${n}%"></i></div>
      <div class="small muted yt-prog-text">${esc(word)}${extra}</div></div>`;
}

/** The YouTube facts under the status control: upload progress, the video link, connection. The next action
 *  itself (Schedule on YouTube, Mark live) belongs to the status control. '' when this post has no YouTube sending. */
export function youtubeBlock(item, platform) {
  if (platform !== 'youtube' || !ytEnabled(item.channel)) return '';
  const post = item.posts.youtube;
  const job = Y.jobs[item.id];
  const st = Y.status && Y.status[item.channel];
  const tz = platformTz(item.channel, 'youtube');
  const id = esc(item.id);
  let inner;
  if (job && RUNNING.includes(job.state)) {
    inner = bar(job);
  } else if (onYouTube(post)) {
    const y = post.youtube;
    const url = safeUrl(post.url || `https://youtu.be/${y.video_id}`);
    const d = y.publish_at ? dual(y.publish_at, tz) : null;
    const link = url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https?:\/\//, ''))}</a>` : esc(y.video_id);
    const when = d && post.status === 'scheduled' ? `<span class="muted"> · goes public ${esc(d.primary)}${d.secondary ? ` (${esc(d.secondary)})` : ''}</span>` : '';
    const lead = post.status === 'posted' ? 'Live on YouTube' : post.status === 'scheduled' ? 'On YouTube' : 'On YouTube (Private, no publish time)';
    const hint = post.status === 'scheduled' ? '<p class="small faint">Change the time below to move it on YouTube too.</p>' : '';
    inner = `<div class="yt-done">${icon('check-circle', 16)}<span><b>${lead}</b> · ${link}${when}</span></div>
        <div class="yt-sub">${y.channel_title ? `<span class="small faint">Channel: ${esc(y.channel_title)}</span>` : ''}
        <button class="btn-link small" data-act="yt-again" data-id="${id}">Upload again</button></div>${hint}`;
  } else if (!['ready', 'planned'].includes(post.status)) {
    return '';
  } else if (!st) {
    inner = '<span class="small muted">Checking the YouTube connection…</span>';
  } else if (!st.has_client_secret) {
    inner = '<p class="small muted">YouTube sending is not set up yet: the Google client secret file is missing (see youtube-setup.md).</p>';
  } else if (!st.connected) {
    const gone = st.needs_reconnect
      ? `<p class="small alert-line">${icon('alert', 14)} YouTube no longer accepts the saved sign-in${st.channel_title ? ` for ${esc(st.channel_title)}` : ''}. Sign in again.</p>` : '';
    inner = `${gone}<div class="yt-sub"><span class="small muted">${esc(channelName(item.channel))} is not connected to YouTube.</span>
      <button class="btn btn-sm" data-act="yt-connect" data-channel="${esc(item.channel)}">${icon('external', 14)} Connect YouTube</button></div>`;
  } else {
    inner = `<span class="small muted">Sends to <b>${esc(st.channel_title)}</b> as Private, public at the planned time.</span>`;
  }
  const failed = job && job.state === 'failed' ? `<p class="alert-line">${icon('alert', 16)} ${esc(job.message || 'The upload failed.')}</p>` : '';
  return `<div class="yt-block">${failed}${inner}</div>`;
}

// ---------- small question dialogs ----------
/** Show a message with buttons. Resolves the clicked button's id, or null when the dialog is closed another way. */
function ask(title, bodyHtml, buttons, { cls = 'modal-sm', itemId = '' } = {}) {
  return new Promise((resolve) => {
    let answer = null;
    const foot = buttons.map((b) => `<button class="${b.link ? 'btn-link' : b.primary ? 'btn btn-primary' : 'btn'}" data-btn="${esc(b.id)}" ${b.primary ? 'data-autofocus' : ''} ${b.disabled ? 'disabled' : ''}>${esc(b.label)}</button>`).join('');
    const m = showModal(`${modalHead(title)}<div class="modal-body">${bodyHtml}</div>
      <div class="modal-foot">${foot}</div>`, { cls, label: title, onClose: () => resolve(answer) });
    if (itemId) m.el.dataset.itemId = itemId;
    m.el.querySelector('.modal-foot').addEventListener('click', (e) => {
      const b = e.target.closest('[data-btn]');
      if (!b || b.disabled) return;
      answer = b.dataset.btn;
      m.close();
    });
  });
}

function connect(channel) {
  if (api.sample) { toast('Connecting is not available in sample mode.', 'error'); return; }
  window.open(`/api/youtube/connect?channel=${enc(channel)}`, '_blank', 'noopener');
  toast('Finish signing in in the new tab, then come back here.');
}

async function askReconnect(channel) {
  const a = await ask('Reconnect YouTube', `<p>${esc(RECONNECT)}</p><p class="small muted">Everything else keeps working. Sign in once more and keep every permission box ticked.</p>`,
    [{ id: 'no', label: 'Not now' }, { id: 'go', label: 'Reconnect YouTube', primary: true }]);
  if (a === 'go') connect(channel);
}

function problemText(e) { return e && e.message ? e.message : 'Something went wrong.'; }

// ---------- the confirm dialog (a real preview) ----------
/** Resolves 'go' (upload / update), 'manual' (the owner scheduled it in Studio), or null. */
function confirmDialog({ item, pv, mode, again }) {
  const at = pv.at;
  const when = at ? `<div class="kv"><span class="label">Goes public</span><span>${esc(full(at, IST))}<br><span class="muted">${esc(full(at, NY))}</span></span></div>` : '';
  const warn = again
    ? `<p class="alert-line">${icon('alert', 16)} This post already has a video on YouTube${pv.video_id ? ` (${esc(pv.video_id)})` : ''}. Uploading again makes a second video. Delete the first one in YouTube Studio if you do not want both.</p>` : '';
  const problems = (pv.problems || []).map((p) => `<p class="alert-line">${icon('alert', 16)} ${esc(p.message)}</p>`).join('');
  const needScope = mode === 'reschedule' && !pv.can_update ? `<p class="alert-line">${icon('alert', 16)} ${esc(RECONNECT)}</p>` : '';
  const blocked = (pv.problems || []).length > 0 || !!needScope;
  const copyName = (item.source && item.source.copy_file) || 'upload.md';
  const head = again ? 'Upload this video again?' : mode === 'reschedule' ? 'Schedule on YouTube again' : 'Schedule on YouTube';
  const goLabel = mode === 'reschedule' ? 'Set the time on YouTube' : again ? 'Upload again' : 'Upload and schedule';
  const intro = mode === 'reschedule'
    ? '<p class="muted small">This video is already on YouTube as Private with no publish time. This sets its time; nothing is uploaded again.</p>' : '';
  return ask(head, `${warn}${intro}
      <div class="kv"><span class="label">Channel</span><span><b>${esc(pv.channel_title || channelName(item.channel))}</b></span></div>
      <div class="kv"><span class="label">Title</span><span>${pv.title ? esc(pv.title) : '<span class="faint">Missing</span>'}</span></div>
      <div class="kv"><span class="label">Description</span><div class="yt-desc" tabindex="0" aria-label="Description that will be sent">${pv.description ? esc(pv.description) : '<span class="faint">Empty</span>'}</div></div>
      ${when}
      <p>Private now, goes Public automatically at that time.</p>
      <p>No cover is uploaded.</p>
      <p class="muted small">Have you watched the whole video, with sound, and read the title and description? Check it first.</p>
      ${problems}${needScope}
      <button class="btn btn-sm" type="button" data-open-copy="1">${icon('folder', 14)} Open ${esc(copyName)}</button>`,
  [{ id: 'manual', label: MANUAL_LINK, link: true }, { id: 'no', label: 'Cancel' }, { id: 'go', label: goLabel, primary: true, disabled: blocked }],
  { cls: 'modal-md', itemId: item.id });
}

// "Open upload.md" lives in the modal body, so listen once on the document.
document.addEventListener('click', (e) => {
  const b = e.target instanceof Element ? e.target.closest('[data-open-copy]') : null;
  if (!b) return;
  const dlg = b.closest('.modal');
  const id = dlg && dlg.dataset.itemId;
  if (id) openCopy(id);
});

function openCopy(id) {
  const item = getItem(id);
  if (!item) return;
  openPath(id, item.source && item.source.copy_file ? 'copy' : 'folder');
}

/** The whole "Schedule on YouTube" flow. force = Upload again (a second copy). */
export async function scheduleOnYouTube(id, { force = false } = {}) {
  const item = getItem(id);
  if (!item || !ytEnabled(item.channel)) return;
  if (!Y.status) await loadStatus();
  const st = Y.status && Y.status[item.channel];
  const name = channelName(item.channel);
  if (!st || !st.has_client_secret) {
    const a = await ask('YouTube is not set up', '<p>The Google client secret file is missing, so nothing can be uploaded from here (see youtube-setup.md).</p>',
      [{ id: 'manual', label: MANUAL_LINK, link: true }, { id: 'no', label: 'Close', primary: true }]);
    if (a === 'manual') await tickPost(id, 'youtube', 'scheduled', true, { manual: true });
    return;
  }
  if (!st.connected) {
    const a = await ask('Connect YouTube first', `<p>${esc(name)} schedules on YouTube from here, but it is not connected yet. Connect it, then press Schedule again.</p>${st.needs_reconnect ? '<p class="alert-line">The saved sign-in no longer works.</p>' : ''}`,
      [{ id: 'manual', label: MANUAL_LINK, link: true }, { id: 'no', label: 'Cancel' }, { id: 'connect', label: 'Connect YouTube', primary: true }]);
    if (a === 'connect') connect(item.channel);
    else if (a === 'manual') await tickPost(id, 'youtube', 'scheduled', true, { manual: true });
    return;
  }
  if (!item.posts.youtube.at) {
    let suggested = null;
    try { suggested = ((await api.getFreeSlots(id, 'youtube', 1)).slots || [])[0] || null; } catch { /* the dialog still works */ }
    const picked = await askTime(id, 'youtube', suggested);
    if (!picked) return;
    if (!(await patchPost(id, 'youtube', { status: 'planned', at: picked }))) return;
  }
  let pv;
  try { pv = await api.ytPreview(id); } catch (e) { toast(problemText(e), 'error'); return; }
  const mode = onYouTube(getItem(id).posts.youtube) && !force ? 'reschedule' : 'upload';
  const answer = await confirmDialog({ item, pv, mode, again: force });
  if (answer === 'manual') { await tickPost(id, 'youtube', 'scheduled', true, { manual: true }); return; }
  if (answer !== 'go') return;
  if (mode === 'reschedule') {
    try {
      const r = await api.ytMove(id, { at: getItem(id).posts.youtube.at, schedule: true });
      applyReply(r);
      toast('Scheduled on YouTube');
    } catch (e) {
      toast(problemText(e), 'error');
      if (e.data && e.data.needs_scope) askReconnect(item.channel);
    }
    return;
  }
  try {
    const r = await api.ytSend(id, { confirm_channel_title: st.channel_title, force: !!force });
    Y.jobs[id] = r.progress;
    track(id);
    notify();
    toast('Upload started. You can keep working.');
  } catch (e) {
    toast(e.message, 'error');
    notify();
  }
}

// ---------- the Scheduled tick on a YouTube post ----------
hooks.ytSchedule = (id) => scheduleOnYouTube(id);

hooks.ytTick = async (id, on) => {
  const item = getItem(id);
  if (!item || !ytEnabled(item.channel)) return { handled: false };
  const post = item.posts.youtube;
  if (on) {
    if (post.status === 'scheduled' || post.status === 'posted') return { handled: false };
    if (onYouTube(post) && post.youtube.publish_at) return { handled: false }; // already on YouTube with a time: a plain tick
    await scheduleOnYouTube(id);
    return { handled: true, result: null };
  }
  if (post.status === 'scheduled' && onYouTube(post)) {
    await askUnschedule(id);
    return { handled: true, result: null };
  }
  return { handled: false };
};

async function askUnschedule(id) {
  const item = getItem(id);
  if (!Y.status) await loadStatus();
  const st = Y.status && Y.status[item.channel];
  const canUpdate = !!(st && st.can_update);
  const msg = 'This video is scheduled on YouTube. Removing the schedule here does not delete it on YouTube. Also make it plain Private with no publish time on YouTube?';
  const a = await ask('Remove the schedule?', `<p>${esc(msg)}</p>${canUpdate ? '' : `<p class="alert-line">${icon('alert', 16)} ${esc(RECONNECT)}</p>`}`,
    [{ id: 'no', label: 'Cancel' }, { id: 'here', label: 'Only here' },
      canUpdate ? { id: 'yes', label: 'Yes', primary: true } : { id: 'reconnect', label: 'Reconnect YouTube', primary: true }]);
  if (a === 'reconnect') { connect(item.channel); return; }
  if (a === 'here') { await tickPost(id, 'youtube', 'scheduled', false, { plain: true }); return; }
  if (a !== 'yes') return;
  try {
    const r = await api.ytUnschedule(id);
    applyReply(r);
    if (r.write_back_warning) toast(r.write_back_warning, 'error');
    toast('Made Private on YouTube and unscheduled here');
  } catch (e) {
    toast(problemText(e), 'error');
    if (e.data && e.data.needs_scope) askReconnect(item.channel);
    notify();
  }
}

// ---------- moving a video that is already on YouTube ----------
hooks.ytMove = async (id, newAt) => {
  const item = getItem(id);
  const post = item.posts.youtube;
  if (post.status === 'posted') { toast('This video is already live on YouTube, so its time cannot be changed here.', 'error'); notify(); return null; }
  if (post.at && ms(post.at) === ms(newAt)) { notify(); return null; }
  if (ms(newAt) < nowMs() + MIN_LEAD_MS) { toast('Pick a time at least 15 minutes from now. YouTube needs a later time to schedule.', 'error'); notify(); return null; }
  if (!Y.status) await loadStatus();
  const st = Y.status && Y.status[item.channel];
  if (!st || !st.can_update) {
    await askReconnect(item.channel);
    notify();
    return null;
  }
  const a = await ask('Move it on YouTube too?',
    `<p>This is scheduled on YouTube for <b>${esc(full(post.at, IST))}</b>. Move it to <b>${esc(full(newAt, IST))}</b> on YouTube too?</p>`,
    [{ id: 'no', label: 'No' }, { id: 'yes', label: 'Yes', primary: true }]);
  if (a !== 'yes') { notify(); return null; }
  try {
    const r = await api.ytMove(id, { at: newAt });
    applyReply(r);
    if (r.write_back_warning) toast(r.write_back_warning, 'error');
    toast(`Moved on YouTube and here: ${full(newAt, IST)}`);
    return r;
  } catch (e) {
    toast(problemText(e), 'error');
    if (e.data && e.data.needs_scope) askReconnect(item.channel);
    notify();
    return null;
  }
};

// ---------- Check YouTube ----------
let checking = false;
async function checkYouTube(el) {
  if (checking) return;
  checking = true;
  if (el) { el.disabled = true; el.classList.add('is-busy'); }
  try {
    const r = await api.ytCheck();
    adoptFull(r.state);
    const s = r.summary;
    toast(`${s.matched} matched, ${s.updated} updated, ${s.warnings} ${s.warnings === 1 ? 'warning' : 'warnings'}`);
    (r.write_back_warnings || []).forEach((w) => toast(w, 'error'));
  } catch (e) {
    toast(problemText(e), 'error');
  } finally {
    checking = false;
    if (el) { el.disabled = false; el.classList.remove('is-busy'); }
  }
}

// ---------- the accounts dialog ----------
function accountsBody() {
  const rows = channels().filter((c) => ytEnabled(c.id)).map((c) => {
    const st = (Y.status || {})[c.id];
    let line;
    let btn = '';
    if (!st) line = '<span class="muted">Checking…</span>';
    else if (!st.has_client_secret) line = '<span class="muted">The Google client secret file is missing (see youtube-setup.md).</span>';
    else if (st.needs_reconnect) {
      line = `<span class="danger-text">Sign-in expired${st.channel_title ? ` for ${esc(st.channel_title)}` : ''}.</span>`;
      btn = `<button class="btn btn-sm" data-act="yt-connect" data-channel="${esc(c.id)}">Sign in again</button>`;
    } else if (st.connected) {
      line = `Connected to <b>${esc(st.channel_title)}</b>${st.can_update ? '' : `<br><span class="muted">${esc(RECONNECT)}</span>`}`;
      btn = `${st.can_update ? '' : `<button class="btn btn-sm btn-primary" data-act="yt-connect" data-channel="${esc(c.id)}">Reconnect</button>`}
        <button class="btn btn-sm" data-act="yt-disconnect" data-channel="${esc(c.id)}">Disconnect</button>`;
    } else {
      line = '<span class="muted">Not connected.</span>';
      btn = `<button class="btn btn-sm btn-primary" data-act="yt-connect" data-channel="${esc(c.id)}">Connect YouTube</button>`;
    }
    return `<div class="yt-acct" style="--ch:${esc(c.color)}"><div><span class="chip-ch"><i class="chdot" style="--ch:${esc(c.color)}"></i>${esc(c.name)}</span>
      <div class="small">${line}</div></div><div class="yt-acct-btns">${btn}</div></div>`;
  }).join('');
  return rows || '<p class="muted">Sending to YouTube is not turned on for any channel.</p>';
}

function renderAccounts() {
  if (Y.accounts && Y.accounts.el.isConnected) Y.accounts.el.querySelector('.modal-body').innerHTML = accountsBody() + ACCT_NOTE;
}

const ACCT_NOTE = '<p class="small muted">Each channel signs in on its own. Check the channel name shown here before you send a video.</p>';

function openAccounts() {
  if (Y.accounts && Y.accounts.el.isConnected) return;
  Y.accounts = showModal(`${modalHead('YouTube accounts')}
    <div class="modal-body">${accountsBody()}${ACCT_NOTE}</div>
    <div class="modal-foot"><button class="btn" data-act="modal-close">Close</button></div>`,
  { cls: 'modal-sm', label: 'YouTube accounts', onClose: () => { Y.accounts = null; } });
  loadStatus();
}

onClick({
  'yt-send': (el) => { scheduleOnYouTube(el.dataset.id, { force: false }); },
  'yt-schedule': (el) => {
    if (el.getAttribute('aria-disabled') === 'true') { toast(el.dataset.tip || 'This cannot be scheduled yet.', 'error'); return; }
    const item = getItem(el.dataset.id);
    if (item) { const why = scheduleBlock(item); if (why) { toast(why, 'error'); return; } }
    scheduleOnYouTube(el.dataset.id);
  },
  'yt-again': (el) => { scheduleOnYouTube(el.dataset.id, { force: true }); },
  'yt-manual': async (el) => {
    const ok = await confirmBox('Tick Scheduled by hand?', 'Use this only if you already scheduled this video in YouTube Studio. Nothing is uploaded.', 'Tick Scheduled');
    if (ok) await tickPost(el.dataset.id, 'youtube', 'scheduled', true, { manual: true });
  },
  'yt-connect': (el) => connect(el.dataset.channel),
  'yt-accounts': () => openAccounts(),
  'yt-check': (el) => { checkYouTube(el); },
  'yt-disconnect': async (el) => {
    const ch = el.dataset.channel;
    const st = (Y.status || {})[ch];
    const ok = await confirmBox('Disconnect YouTube?', `${channelName(ch)} will stop being connected to ${st && st.channel_title ? `'${st.channel_title}'` : 'its channel'}. Videos already on YouTube are not touched.`, 'Disconnect');
    if (!ok) return;
    try {
      await api.ytDisconnect(ch);
      Y.sig = '';
      await loadStatus();
      toast('Disconnected');
    } catch (e) { toast(e.message, 'error'); }
  },
});

