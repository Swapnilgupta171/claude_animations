// "Send to my phone": a day's filled Instagram slots go to the owner's own Telegram bot (videos, times,
// Main/Trial, captions), so they can post from the phone while the laptop is off. Nothing is sent by itself.
// The first time, this dialog walks through making the bot and linking the chat. The token is typed here by the
// owner and kept by the server (data/telegram/bot.json); the page never shows it again.

import { esc, plural } from '../util.js';
import { showModal, modalHead } from './modal.js';
import { toast } from './toast.js';
import { adoptFull } from '../state.js';
import * as api from '../api.js';
import { todayYmd, addDays, ago, ms } from '../time.js';

let current = null; // { m, day }
let poll = 0;

export function openPhone(day = todayYmd()) {
  if (current) current.m.close();
  const m = showModal(`${modalHead('Send to my phone')}<div class="modal-body ph-body"><div class="skel" style="height:160px"></div></div>`,
    { label: 'Send to my phone', onClose: () => { clearInterval(poll); current = null; } });
  current = { m, day };
  load();
}

async function load() {
  if (!current) return;
  const { m, day } = current;
  const body = m.el.querySelector('.ph-body');
  let d;
  try {
    d = await api.tgDay(day);
  } catch (e) {
    body.innerHTML = `<p class="ph-err">${esc(e.message)}</p>`;
    return;
  }
  if (!current) return;
  if (!d.status.connected) { body.innerHTML = setupHtml(d.status); return; }
  body.innerHTML = dayHtml(d);
  if (d.job && d.job.state === 'sending') watch();
}

function setupHtml(st) {
  return `<p>Content OS sends the reels to <b>your own Telegram bot</b>, so they arrive on your phone with their time and caption. It takes about two minutes, once.</p>
    <ol class="ph-steps">
      <li class="${st.has_token ? 'is-done' : ''}"><b>Make the bot.</b> In Telegram, open <b>@BotFather</b>, send <code>/newbot</code>, and choose any name and a username ending in <code>bot</code>. BotFather answers with a token like <code>123456789:AAH…</code>.</li>
      <li class="${st.has_token ? 'is-done' : ''}"><b>Paste the token here.</b> It stays on this laptop, in Content OS's data folder.
        ${st.has_token ? `<span class="ph-ok">Connected to @${esc(st.bot)}</span>` : `<span class="ph-row"><input id="ph-token" type="password" autocomplete="off" spellcheck="false" placeholder="Bot token from @BotFather" aria-label="Bot token"><button class="btn btn-primary btn-sm" data-act="ph-token">Connect</button></span>`}</li>
      <li class="${st.linked ? 'is-done' : ''}"><b>Say hello to it.</b> Open ${st.bot ? `<a href="https://t.me/${esc(st.bot)}" target="_blank" rel="noopener">@${esc(st.bot)}</a>` : 'your new bot'} in Telegram and press <b>Start</b>. Then:
        <span class="ph-row"><button class="btn btn-sm ${st.has_token ? 'btn-primary' : ''}" data-act="ph-link" ${st.has_token ? '' : 'disabled'}>Link my chat</button></span></li>
    </ol>`;
}

function dayHtml(d) {
  const today = todayYmd();
  const days = [[today, 'Today'], [addDays(today, 1), 'Tomorrow']];
  const sent = d.status.sent && d.status.sent[d.date];
  const rows = d.entries.map((e) => `<li class="ph-e"><span class="ph-time num">${esc(e.time)}</span>
      <span class="ph-main"><b>${esc(e.label)}</b> · ${esc(e.title)}<span class="small muted">${e.has_video ? `${e.size_mb} MB video` : 'no video: Share to profile'}${e.armed ? ' · set to auto-post' : ''}</span></span></li>`).join('');
  const armed = d.armed ? `<label class="ph-check"><input type="checkbox" id="ph-cancel" checked> Cancel the ${plural(d.armed, 'auto-post')} for these reels (you'll post them yourself, so nothing goes out twice)</label>` : '';
  const can = d.entries.length && !d.problems.length;
  return `<div class="seg-switch ph-days" role="group" aria-label="Day">${days.map(([v, l]) => `<button data-act="ph-day" data-v="${v}" class="${d.date === v ? 'is-on' : ''}">${l}</button>`).join('')}</div>
    <p class="muted small">${esc(d.title)} · to @${esc(d.status.bot)} on Telegram (${esc(d.status.chat_name || 'you')})</p>
    ${d.entries.length ? `<ol class="ph-list">${rows}</ol>` : '<p class="muted">No reel is planned for this day yet. Fill the slots on Tonight or the Calendar first.</p>'}
    ${d.empty ? `<p class="small ph-warn">${plural(d.empty, 'slot is', 'slots are')} still empty on this day.</p>` : ''}
    ${d.problems.length ? `<ul class="ph-err">${d.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    ${armed}
    ${sent ? `<p class="small muted">Already sent ${esc(ago(ms(sent.at)))}. Sending again sends everything again.</p>` : ''}
    <div class="ph-job" id="ph-job" aria-live="polite"></div>
    <div class="ph-foot"><button class="btn btn-ghost btn-sm" data-act="ph-disconnect">Disconnect Telegram</button><span class="grow"></span>
      <button class="btn btn-primary" data-act="ph-send" ${can ? '' : 'disabled'}>Send ${d.entries.length ? plural(d.entries.length, 'reel') : ''} to Telegram</button></div>`;
}

function watch() {
  clearInterval(poll);
  const tick = async () => {
    if (!current) { clearInterval(poll); return; }
    let r;
    try { r = await api.tgJob(); } catch (e) { clearInterval(poll); return; }
    const j = r.job;
    const box = current.m.el.querySelector('#ph-job');
    const btn = current.m.el.querySelector('[data-act=ph-send]');
    if (!j || !box) return;
    if (j.state === 'sending') {
      box.innerHTML = `<div class="ph-bar"><i style="width:${Math.round((j.done / Math.max(1, j.total)) * 100)}%"></i></div><span class="small">${esc(j.step)} · ${j.done} of ${j.total} sent</span>`;
      if (btn) btn.disabled = true;
    } else {
      clearInterval(poll);
      if (j.state === 'done') { box.innerHTML = `<p class="ph-ok">Sent ${plural(j.total, 'reel')}. Check Telegram on your phone.</p>`; toast('Sent to your phone'); }
      else { box.innerHTML = `<p class="ph-err">${esc(j.error || 'Sending failed.')}</p>`; if (btn) btn.disabled = false; }
    }
  };
  tick();
  poll = setInterval(tick, 1500);
}

document.addEventListener('click', async (ev) => {
  const el = ev.target instanceof Element ? ev.target.closest('[data-act^="ph-"], [data-act="tn-phone"]') : null;
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'tn-phone') { openPhone(el.dataset.day || todayYmd()); return; }
  if (!current) return;
  const run = async (fn) => {
    el.disabled = true;
    try { await fn(); } catch (e) { toast(e.message, 'error'); } finally { el.disabled = false; }
  };
  if (act === 'ph-day') { current.day = el.dataset.v; load(); }
  if (act === 'ph-token') {
    const input = current.m.el.querySelector('#ph-token');
    await run(async () => { await api.tgToken(input.value); input.value = ''; toast('Bot connected'); load(); });
  }
  if (act === 'ph-link') await run(async () => { await api.tgLink(); toast('Telegram linked. A test message was sent.'); load(); });
  if (act === 'ph-disconnect') await run(async () => { await api.tgDisconnect(); toast('Telegram disconnected'); load(); });
  if (act === 'ph-send') {
    const cancel = current.m.el.querySelector('#ph-cancel');
    await run(async () => {
      const r = await api.tgSend(current.day, cancel ? cancel.checked : false);
      if (r.state) adoptFull(r.state);
      watch();
    });
  }
});
