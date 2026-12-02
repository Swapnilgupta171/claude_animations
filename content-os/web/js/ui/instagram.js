// Post to Instagram (Job IG-B): "Post to Instagram now", "Schedule for Instagram" (auto-post at the slot while
// Content OS runs), the progress bar, and the facts under the status control. The token never reaches this code.

import * as api from '../api.js';
import { getItem, notify, refresh, applyReply, platformLabel, S } from '../state.js';
import { onClick } from './actions.js';
import { icon } from './icons.js';
import { showModal, modalHead, confirmBox } from './modal.js';
import { toast } from './toast.js';
import { full } from '../time.js';
import { esc, safeUrl } from '../util.js';

const IG = { jobs: {}, timers: new Map(), checked: new Set() };
const RUNNING = ['queued', 'uploading', 'processing', 'waiting', 'publishing'];
const PLATFORMS = ['instagram', 'instagram_trial'];
const key = (id, p) => `${id}|${p}`;

/** Posting from Content OS is on for this channel (config.json instagram_api.publish). */
export const igEnabled = (channel) => {
  const ch = S.data && S.data.config.channels[channel];
  return !!(ch && ch.instagram_api && ch.instagram_api.publish === true);
};
export const igManaged = (item, p) => PLATFORMS.includes(p) && igEnabled(item.channel);
export const igArmed = (post) => !!(post && post.status === 'scheduled' && post.instagram && post.instagram.auto);
export const onInstagram = (post) => !!(post && post.instagram && post.instagram.media_id);

/** A main post whose trial already went out: share in the app, never re-upload. */
export function winnerBlock(item, p) {
  const t = item.posts.instagram_trial;
  return p === 'instagram' && t && t.status === 'posted';
}

// ---------- progress ----------
function track(id, p) {
  const k = key(id, p);
  if (IG.timers.has(k)) return;
  const tick = async () => {
    let r;
    try { r = (await api.igProgress(id, p)).progress; } catch { return; }
    const prev = IG.jobs[k];
    IG.jobs[k] = r;
    if (!RUNNING.includes(r.state)) {
      clearInterval(IG.timers.get(k));
      IG.timers.delete(k);
      if (prev && RUNNING.includes(prev.state)) await finished(id, p, r);
    }
    notify();
  };
  IG.timers.set(k, setInterval(tick, 2000));
  tick();
}

async function finished(id, p, r) {
  await refresh({ force: true });
  if (r.state === 'done') {
    toast(r.permalink ? `Posted on Instagram: ${r.permalink}` : 'Posted on Instagram');
    if (r.reel_lab && /did not|No Reel Lab/.test(r.reel_lab)) toast(r.reel_lab, 'error');
  } else if (r.state === 'failed') {
    toast(r.message || 'Posting to Instagram failed.', 'error');
  }
}

/** A card opened: pick up a job that is already running (page reloaded, or the scheduler started it). */
export function checkIgJob(id, p) {
  if (!PLATFORMS.includes(p) || api.sample) return;
  const k = key(id, p);
  if (IG.checked.has(k)) return;
  IG.checked.add(k);
  api.igProgress(id, p).then((r) => {
    if (r.progress && RUNNING.includes(r.progress.state)) { IG.jobs[k] = r.progress; track(id, p); notify(); }
  }).catch(() => {});
}

// ---------- the card section ----------
function bar(j) {
  const words = { queued: 'Waiting to start…', uploading: 'Uploading to Instagram…', processing: 'Uploaded. Instagram is processing it…',
    waiting: j.message || 'Ready, waiting for the slot…', publishing: 'Publishing…' };
  const n = { queued: 5, uploading: 35, processing: 70, waiting: 90, publishing: 95 }[j.state] || 0;
  return `<div class="yt-prog ig-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="Instagram progress">
    <div class="yt-track"><i style="width:${n}%"></i></div><div class="small muted yt-prog-text">${esc(words[j.state] || j.state)}</div></div>`;
}

export function instagramBlock(item, p) {
  if (!igManaged(item, p)) return '';
  const post = item.posts[p];
  const ig = post.instagram || {};
  const j = IG.jobs[key(item.id, p)];
  const id = esc(item.id), pp = esc(p);
  const lines = [];
  if (j && RUNNING.includes(j.state)) lines.push(bar(j));
  if (onInstagram(post)) {
    const url = safeUrl(ig.permalink || post.url);
    const link = url ? `<a href="${esc(url)}" target="_blank" rel="noopener">Open on Instagram</a>` : esc(ig.media_id);
    const late = ig.late_min ? `<span class="muted"> · ${esc(String(ig.late_min))} min after the slot</span>` : '';
    lines.push(`<div class="yt-done">${icon('check-circle', 16)}<span><b>${p === 'instagram_trial' ? 'Trial reel on Instagram' : 'On Instagram'}</b> · ${link}${late}</span></div>`);
    if (ig.reel_lab) lines.push(`<p class="small faint">Reel Lab: ${esc(ig.reel_lab)}</p>`);
    if (p === 'instagram_trial') lines.push('<p class="small faint">Sharing it to your followers stays in the Instagram app.</p>');
    return `<div class="yt-block ig-block">${lines.join('')}</div>`;
  }
  if (ig.needs_check) {
    lines.push(`<p class="alert-line">${icon('alert', 16)} Instagram did not answer the publish call. Check the Instagram app: if the reel is there, tick Posted; if not, clear this.</p>
      <div class="yt-sub"><button class="btn btn-sm" data-act="ig-clear" data-id="${id}" data-p="${pp}">It is not on Instagram</button></div>`);
  } else if (ig.missed && post.status === 'planned') {
    lines.push(`<p class="alert-line">${icon('alert', 16)} Missed the ${esc(full(ig.missed))} slot. Nothing was posted. Post it now or pick a new time.</p>`);
  } else if (ig.error && !(j && RUNNING.includes(j.state))) {
    lines.push(`<p class="alert-line">${icon('alert', 16)} ${esc(ig.error)}</p>`);
  }
  if (winnerBlock(item, p)) {
    const t = item.posts.instagram_trial;
    const url = safeUrl((t.instagram && t.instagram.permalink) || t.url);
    lines.push(`<p class="small">Winner? Open the trial on Instagram${url ? ` (<a href="${esc(url)}" target="_blank" rel="noopener">link</a>)` : ''} → <b>Share to profile</b>, then tick Posted. Do not upload it again.</p>`);
    return `<div class="yt-block ig-block">${lines.join('')}</div>`;
  }
  const busy = j && RUNNING.includes(j.state);
  if (igArmed(post)) {
    if (!busy) lines.push(`<span class="small muted">Posts by itself at <b>${esc(full(post.at))}</b>, only while this PC and Content OS are running. The upload starts 15 minutes before.</span>`);
    lines.push(`<div class="yt-sub"><button class="btn-link small" data-act="ig-unschedule" data-id="${id}" data-p="${pp}">Cancel the auto-post</button></div>`);
  } else if (['ready', 'planned', 'scheduled'].includes(post.status) && !busy) {
    lines.push(`<div class="yt-sub">
      <button class="btn btn-sm" data-act="ig-now" data-id="${id}" data-p="${pp}">${icon('upload', 14)} Post to Instagram now</button>
      ${post.status === 'planned' ? `<span class="small faint">or use Schedule for Instagram above.</span>` : ''}</div>`);
  }
  return lines.length ? `<div class="yt-block ig-block">${lines.join('')}</div>` : '';
}

// ---------- dialogs ----------
function ask(title, bodyHtml, buttons) {
  return new Promise((resolve) => {
    let answer = null;
    const foot = buttons.map((b) => `<button class="${b.primary ? 'btn btn-primary' : 'btn'}" data-btn="${esc(b.id)}" ${b.primary ? 'data-autofocus' : ''} ${b.disabled ? 'disabled' : ''}>${esc(b.label)}</button>`).join('');
    const m = showModal(`${modalHead(title)}<div class="modal-body">${bodyHtml}</div><div class="modal-foot">${foot}</div>`,
      { cls: 'modal-md', label: title, onClose: () => resolve(answer) });
    m.el.querySelector('.modal-foot').addEventListener('click', (e) => {
      const b = e.target.closest('[data-btn]');
      if (!b || b.disabled) return;
      answer = b.dataset.btn;
      m.close();
    });
  });
}

function preview(item, p, pv, mode) {
  const trial = p === 'instagram_trial';
  const probs = [...(pv.problems || []), ...(mode === 'schedule' && pv.slot_problem ? [pv.slot_problem] : [])];
  const when = mode === 'schedule'
    ? `<div class="kv"><span class="label">Posts at</span><span><b>${esc(full(pv.at))}</b><br><span class="muted small">Only if this PC and Content OS are running then. A missed slot is not posted late; you get a warning.</span></span></div>`
    : '<div class="kv"><span class="label">Posts</span><span><b>Now</b>, as soon as Instagram has processed it (a minute or two).</span></div>';
  return `
    <div class="kv"><span class="label">Account</span><span><b>@${esc(pv.username || '?')}</b></span></div>
    <div class="kv"><span class="label">As</span><span>${trial ? '<b>Trial reel</b>: shown to non-followers only. You share a winner to followers yourself, in the app.' : '<b>Main reel</b> on the profile and feed.'}</span></div>
    ${when}
    <div class="kv"><span class="label">File</span><span>${pv.file ? `${esc(pv.file)} <span class="muted">(${esc(String(pv.size_mb))} MB)</span>` : '<span class="faint">Missing</span>'}</span></div>
    <div class="kv"><span class="label">Caption</span><div class="yt-desc" tabindex="0">${pv.caption ? esc(pv.caption) : '<span class="faint">Missing</span>'}</div></div>
    <div class="kv"><span class="label">Cover</span><span>Frame at ${pv.thumb_offset_ms != null ? `${(pv.thumb_offset_ms / 1000).toFixed(1)} s` : 'Instagram’s default'} (cover.jpg is not uploaded).</span></div>
    <p class="small muted">No trending sound: the API posts the file's own audio. Quota today: ${pv.quota_used ?? '?'} of ${pv.quota_total ?? '?'} used.</p>
    ${probs.map((x) => `<p class="alert-line">${icon('alert', 16)} ${esc(x)}</p>`).join('')}`;
}

async function getPreview(id, p) {
  try { return await api.igPreview(id, p); } catch (e) { toast(e.message, 'error'); return null; }
}

export async function postNow(id, p) {
  const item = getItem(id);
  if (!item || !igManaged(item, p)) return;
  const pv = await getPreview(id, p);
  if (!pv) return;
  const blocked = (pv.problems || []).length > 0 || !pv.username;
  const a = await ask(`Post to Instagram now (${platformLabel(item.channel, p)})`, preview(item, p, pv, 'now'),
    [{ id: 'no', label: 'Cancel' }, { id: 'go', label: 'Post it now', primary: true, disabled: blocked }]);
  if (a !== 'go') return;
  try {
    const r = await api.igPublish(id, p, { confirm_username: pv.username });
    IG.jobs[key(id, p)] = r.progress;
    track(id, p);
    notify();
    toast('Posting to Instagram. You can keep working.');
  } catch (e) { toast(e.message, 'error'); }
}

export async function scheduleForInstagram(id, p) {
  const item = getItem(id);
  if (!item || !igManaged(item, p)) return;
  if (!item.posts[p].at) { toast('Pick a time for this post first.', 'error'); return; }
  const pv = await getPreview(id, p);
  if (!pv) return;
  const blocked = (pv.problems || []).length > 0 || !!pv.slot_problem || !pv.username;
  const a = await ask(`Schedule for Instagram (${platformLabel(item.channel, p)})`, preview(item, p, pv, 'schedule'),
    [{ id: 'no', label: 'Cancel' }, { id: 'go', label: 'Schedule it', primary: true, disabled: blocked }]);
  if (a !== 'go') return;
  try {
    applyReply(await api.igSchedule(id, p, { confirm_username: pv.username }));
    toast(`Scheduled for Instagram: ${full(getItem(id).posts[p].at)}`);
  } catch (e) { toast(e.message, 'error'); }
}

onClick({
  'ig-now': (el) => { postNow(el.dataset.id, el.dataset.p); },
  'ig-schedule': (el) => {
    if (el.getAttribute('aria-disabled') === 'true') { toast(el.dataset.tip || 'This cannot be scheduled.', 'error'); return; }
    scheduleForInstagram(el.dataset.id, el.dataset.p);
  },
  'ig-unschedule': async (el) => {
    const ok = await confirmBox('Cancel the auto-post?', 'The post goes back to Planned and nothing is sent to Instagram.', 'Cancel auto-post');
    if (!ok) return;
    try { applyReply(await api.igUnschedule(el.dataset.id, el.dataset.p)); toast('Auto-post cancelled'); } catch (e) { toast(e.message, 'error'); }
  },
  'ig-clear': async (el) => {
    const ok = await confirmBox('Not on Instagram?', 'Only press this after checking the Instagram app: the reel is NOT there. You can then post it again.', 'It is not there');
    if (!ok) return;
    try { applyReply(await api.igClearCheck(el.dataset.id, el.dataset.p)); toast('Cleared'); } catch (e) { toast(e.message, 'error'); }
  },
});

