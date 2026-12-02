// Writes. Every one goes through the server, merges the reply into the state, and says what happened.
// On failure: a red toast with the server's sentence, and a re-render so the control returns to its old value.

import * as api from './api.js';
import { applyReply, applyItem, notify, getItem, platformTz, platformLabel } from './state.js';
import { toast } from './ui/toast.js';
import { showModal, modalHead } from './ui/modal.js';
import { esc } from './util.js';
import { full, toLocalInput, fromLocalInput, zoneLabel, ymd } from './time.js';

export const flash = { popDay: null, doneDay: null }; // read once by the home view to animate

// Filled in by ui/youtube.js (it imports this file, so this file cannot import it).
//   ytTick(id, on)     -> { handled, result }  the Scheduled tick on a YouTube post
//   ytMove(id, at)     -> reply | null         move a video that is already on YouTube
//   ytSchedule(id)     -> void                 the confirm-and-upload flow
export const hooks = {};

const onYT = (post) => !!(post && post.youtube && post.youtube.video_id);

function wbWarn(r) { if (r && r.write_back_warning) toast(r.write_back_warning, 'error'); }

export async function patchPost(id, p, body, okMessage) {
  try {
    const r = await api.patchPost(id, p, body);
    applyReply(r);
    wbWarn(r);
    if (okMessage) toast(okMessage);
    return r;
  } catch (e) {
    toast(e.message, 'error');
    notify();
    return null;
  }
}

/** Put a post into a slot (or any time). Ready posts become Planned; Scheduled ones keep their status. */
export async function planAt(id, p, at) {
  const item = getItem(id);
  const status = item && item.posts[p] ? item.posts[p].status : 'ready';
  if (p === 'youtube' && status === 'scheduled' && onYT(item.posts[p]) && hooks.ytMove) return hooks.ytMove(id, at);
  const body = status === 'scheduled' || status === 'planned' ? { at } : { status: 'planned', at };
  const tz = platformTz(item.channel, p);
  void tz;
  return patchPost(id, p, body, `Planned for ${full(at)}`);
}

/** Change the time of a post from the card. A video that is already on YouTube is moved there too (after asking). */
export async function changeTime(id, p, field, iso) {
  const item = getItem(id);
  const post = item && item.posts[p];
  if (field === 'at' && p === 'youtube' && post && post.status === 'scheduled' && onYT(post) && hooks.ytMove) return hooks.ytMove(id, iso);
  return patchPost(id, p, { [field]: iso }, 'Time saved');
}

/** opts.manual: "I already scheduled it in YouTube Studio" (a plain tick). opts.plain: skip the YouTube flow. */
export async function tickPost(id, p, box, on, opts = {}) {
  try {
    if (box === 'scheduled' && p === 'youtube' && hooks.ytTick && !opts.manual && !opts.plain) {
      const h = await hooks.ytTick(id, on);
      if (h.handled) return h.result || null;
    }
    let r;
    try {
      r = await api.tick(id, p, box, on, undefined, !!opts.manual);
    } catch (e) {
      if (e.data && e.data.needs_upload && hooks.ytSchedule) {
        await hooks.ytSchedule(id);
        return null;
      }
      if (e.data && e.data.needs_time) {
        const at = await askTime(id, p, e.data.suggested_at);
        if (!at) { notify(); return null; }
        r = await api.tick(id, p, box, on, at, !!opts.manual);
      } else {
        throw e;
      }
    }
    if (box === 'posted' && on) {
      const post = r.item.posts[p];
      const tz = platformTz(r.item.channel, p);
      flash.popDay = post.posted_at ? ymd(Date.parse(post.posted_at), tz) : null;
      flash.doneDay = flash.popDay;
    }
    applyReply(r);
    wbWarn(r);
    toast(box === 'posted' ? (on ? 'Marked as posted' : 'Moved back to scheduled') : (on ? 'Marked as scheduled' : 'Scheduled tick removed'));
    return r;
  } catch (e) {
    toast(e.message, 'error');
    notify();
    return null;
  }
}

export async function saveStats(id, p, row) {
  try {
    const r = await api.addStats(id, p, row);
    applyItem(r.item);
    toast('Numbers saved');
    return r;
  } catch (e) {
    toast(e.message, 'error');
    return null;
  }
}

export async function openPath(id, what) {
  try {
    await api.openPath(id, what);
    return true;
  } catch (e) {
    toast(e.message, 'error');
    return false;
  }
}

/** Ask for a time when Scheduled is ticked on a post that has none. Resolves an ISO string or null. */
export function askTime(id, p, suggested) {
  const item = getItem(id);
  const tz = platformTz(item.channel, p);
  const title = esc(item.title);
  return new Promise((resolve) => {
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    const m = showModal(`
      ${modalHead('When is it scheduled for?')}
      <div class="modal-body">
        <p class="muted">${title} · ${esc(platformLabel(item.channel, p))}</p>
        <label class="field"><span class="label">Date and time (${esc(zoneLabel(tz))})</span>
          <input type="datetime-local" class="input" id="asktime-input" value="${esc(toLocalInput(suggested, tz))}" data-autofocus></label>
        <p class="small muted" id="asktime-ist">${suggested ? esc(full(suggested)) : ''}</p>
      </div>
      <div class="modal-foot"><button class="btn" data-act="modal-close">Cancel</button>
        <button class="btn btn-primary" id="asktime-ok">Set time and tick</button></div>`, { label: 'Pick a time', cls: 'modal-sm', onClose: () => finish(null) });
    const input = m.el.querySelector('#asktime-input');
    const ist = m.el.querySelector('#asktime-ist');
    input.addEventListener('input', () => {
      const iso = fromLocalInput(input.value, tz);
      ist.textContent = iso ? full(iso) : '';
    });
    m.el.querySelector('#asktime-ok').addEventListener('click', () => {
      const iso = fromLocalInput(input.value, tz);
      if (!iso) { toast('Pick a date and time first.', 'error'); return; }
      finish(iso);
      m.close();
    });
  });
}
