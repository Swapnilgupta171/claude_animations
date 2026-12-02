// The upload card: HTML builders. drawer.js owns the state and the events.
// Order (fast to use): a compact poster with Play and the files → platform tabs → the status control →
// the text to copy → when → checklist, link, notes, numbers, engine → skip.

import { esc, dur } from '../util.js';
import { icon } from './icons.js';
import { mediaUrl, hasMedia } from '../api.js';
import { channelName, platformCfg, platformLabel, platformTz, postsOf } from '../state.js';
import { dual, full, toLocalInput, zoneLabel, displayTz } from '../time.js';
import { statsBlock } from './stats.js';
import { youtubeBlock } from './youtube.js';
import { instagramBlock } from './instagram.js';
import { onYouTube } from './ytstate.js';
import { statusLarge, stateOf } from './status.js';
import { poster, posterUrl, em, EMOJI, chEm, pfEm } from './poster.js';

const KIND = { reel: 'Reel', short: 'Short', long: 'Long video' };

function fileBtn(what, label, emoji, id, name) {
  return `<button class="file-btn" data-act="open-path" data-what="${what}" data-id="${esc(id)}" ${name ? `data-tip="${esc(name)}"` : ''} aria-label="Show the ${esc(label.toLowerCase())} in its folder">${em(emoji)}<span>${esc(label)}</span></button>`;
}

export function topHtml(item, playing) {
  const s = item.source || {};
  const dir = String(s.dir || '').split(/[\\/]/).filter(Boolean).pop() || '';
  const hasVideo = hasMedia && s.video && !item.missing;
  const wide = item.kind === 'long';
  let alerts = '';
  if (item.missing) alerts += `<p class="alert-line">${icon('alert', 16)} Folder not found. It may have been moved or renamed.</p>`;
  else if (!s.video) alerts += `<p class="alert-line">${icon('alert', 16)} No video file found in this folder</p>`;
  const files = item.missing ? '' : `<div class="cd-files">
      ${s.video ? fileBtn('video', 'Video', '🎬', item.id, s.video) : ''}
      ${s.cover ? fileBtn('cover', 'Cover', '🖼️', item.id, s.cover) : '<span class="file-none" data-tip="The poster is a frame from the video">🖼️ No cover file</span>'}
      ${fileBtn('folder', 'Folder', '📁', item.id, s.dir)}</div>`;
  const media = playing && hasVideo
    ? `<div class="cd-player ${wide ? 'is-wide' : ''}"><video controls autoplay playsinline src="${esc(mediaUrl(item.id, 'video'))}" poster="${esc(posterUrl(item))}"></video>
        <button class="icon-btn cd-stop" data-act="stop-play" aria-label="Close the video">${icon('close', 18)}</button></div>`
    : `<div class="cd-poster ${wide ? 'is-wide' : ''}">${poster(item, { size: 'md', fill: true, eager: true })}
        ${hasVideo ? `<button class="cd-play" data-act="play" aria-label="Play the video">${icon('play', 20)}</button>` : ''}</div>`;
  return `<div class="cd-top ${playing && hasVideo ? 'is-playing' : ''} ${wide ? 'is-wide' : ''}" data-title="${esc(item.title)}">
    ${media}
    <div class="cd-head">
      <div class="cd-chips"><span class="ch-badge ch-${esc(item.channel)}">${chEm(item.channel)}${esc(channelName(item.channel))}</span>
        <span class="meta-chip">${esc(KIND[item.kind] || item.kind)}</span><span class="meta-chip num">${esc(dur(item.duration_s))}</span>
        ${item.shelf === 'old' ? '<span class="meta-chip">Old shelf</span>' : ''}</div>
      <h2 class="cd-title" id="cardTitle">${esc(item.title)}</h2>
      <div class="cd-folder mono" title="${esc(s.dir || '')}">${esc(dir)}</div>
      ${alerts}${files}
    </div></div>`;
}

export function tabsHtml(item, platform) {
  const posts = postsOf(item);
  if (posts.length < 2) return '';
  return `<div class="tabs cd-tabs" role="tablist" aria-label="Platform">${posts.map(([p]) => {
    const s = stateOf(item, p);
    return `<button role="tab" class="tab ${p === platform ? 'is-on' : ''}" aria-selected="${p === platform}" data-act="tab" data-p="${esc(p)}">
      ${pfEm(p)}<span>${esc(platformLabel(item.channel, p))}</span><span class="tab-st st-${esc(s.key)}" title="${esc(s.word)}">${em(s.emoji)}<span class="sr">: ${esc(s.word)}</span></span></button>`;
  }).join('')}</div>`;
}

const TEXT_ICON = icon('copy', 14);

export function copyHtml(item, platform, copy, expanded) {
  const head = `<h3 class="sec-title">${em('📋')}Text to paste <span class="muted">· ${esc(platformLabel(item.channel, platform))}</span></h3>`;
  if (!copy) return `<section class="card-sec">${head}<div class="skel skel-lines"></div></section>`;
  if (copy.error) return `<section class="card-sec">${head}<p class="alert-line">${esc(copy.error)}</p></section>`;
  let html = `<section class="card-sec">${head}`;
  if (copy.problem) html += `<p class="alert-line">${icon('alert', 16)} ${esc(copy.problem)}</p>`;
  (copy.fields || []).forEach((f, i) => {
    const text = String(f.text || '');
    const open = expanded.has(`${platform}:${f.key}`);
    html += `<div class="fblock" data-key="${esc(f.key)}">
      <div class="fb-head"><span class="label">${esc(f.label)}</span>
        <button class="btn btn-sm btn-copy" data-act="copy" data-i="${i}" ${text ? '' : 'disabled'} aria-label="Copy the ${esc(f.label.toLowerCase())}">${TEXT_ICON}<span>Copy</span></button></div>
      ${text ? `<div class="fb-text ${open ? '' : 'is-clipped'}">${esc(text)}</div>
      <button class="btn-link fb-more" data-act="show-all" data-key="${esc(f.key)}" hidden>${open ? 'Show less' : 'Show all'}</button>`
        : '<div class="fb-text faint">Empty</div>'}</div>`;
  });
  if (copy.reference) {
    html += `<details class="ref"><summary>Sources (for reference, not copied)</summary><pre>${esc(copy.reference)}</pre></details>`;
  }
  return html + '</section>';
}

export function whenHtml(item, platform, free) {
  const post = item.posts[platform];
  const tz = platformTz(item.channel, platform);
  const st = post.status;
  if (st === 'skipped' || st === 'making') return '';
  const posted = st === 'posted';
  const when = posted ? (post.posted_at || post.at) : post.at;
  const d = when ? dual(when, tz) : null;
  let html = `<section class="card-sec"><h3 class="sec-title">${em(posted ? '🟢' : '📅')}${posted ? 'Went live' : 'When'}</h3>
    <div class="when-row">${d ? `<span class="when-text">${esc(d.primary)}${d.secondary ? ` <span class="muted">· ${esc(d.secondary)}</span>` : ''}</span>` : '<span class="muted">No time set</span>'}
    ${st === 'scheduled' || st === 'planned' ? (post.confirmed ? '' : '<span class="faint small">not confirmed</span>') : ''}</div>`;
  html += `<div class="when-pick"><label class="field grow"><span class="label">${posted ? 'Went live' : 'Date and time'} (${esc(zoneLabel(tz))})</span>
      <input type="datetime-local" class="input" value="${esc(toLocalInput(when, tz))}" data-act="set-time" data-id="${esc(item.id)}" data-p="${esc(platform)}" data-field="${posted ? 'posted_at' : 'at'}"></label>
      ${!posted && post.at && !(st === 'scheduled' && onYouTube(post)) ? `<button class="btn btn-quiet" data-act="clear-time" data-id="${esc(item.id)}" data-p="${esc(platform)}">Clear time</button>` : ''}</div>`;
  if (tz !== displayTz() && when) html += `<p class="small muted when-ist">${esc(full(when, displayTz()))}</p>`;
  if (!posted && free && free.length) {
    html += `<div class="quick"><span class="label">Next free slots</span><div class="quick-row">${free.map((iso) =>
      `<button class="btn btn-sm btn-slot" data-act="quick-slot" data-at="${esc(iso)}" data-id="${esc(item.id)}" data-p="${esc(platform)}">${esc(full(iso))}</button>`).join('')}</div></div>`;
  }
  return html + '</section>';
}

export function checklistHtml(item, platform) {
  const lines = platformCfg(item.channel, platform).checklist || [];
  if (!lines.length) return '';
  const done = new Set(item.posts[platform].checks || []);
  const n = lines.filter((l) => done.has(l)).length;
  return `<section class="card-sec"><h3 class="sec-title">${em('☑️')}Checklist <span class="muted num">${n}/${lines.length}</span></h3><div class="checks">${lines.map((l, i) => `
    <label class="check"><input type="checkbox" data-act="check" data-i="${i}" data-id="${esc(item.id)}" data-p="${esc(platform)}" ${done.has(l) ? 'checked' : ''}>
    <span class="tick-box sm">${icon('check', 12)}</span><span>${esc(l)}</span></label>`).join('')}</div></section>`;
}

export function linkNotesHtml(item, platform) {
  const post = item.posts[platform];
  const showLink = post.status === 'scheduled' || post.status === 'posted';
  return `<section class="card-sec">
    ${showLink ? `<label class="field"><span class="label">${em('🔗')}Link</span><input class="input" type="url" placeholder="https://" value="${esc(post.url || '')}" data-act="save-url" data-id="${esc(item.id)}" data-p="${esc(platform)}" data-orig="${esc(post.url || '')}"></label>` : ''}
    <label class="field"><span class="label">${em('🗒️')}Notes</span><textarea class="input" rows="3" data-act="save-notes" data-id="${esc(item.id)}" data-p="${esc(platform)}" data-orig="${esc(post.notes || '')}">${esc(post.notes || '')}</textarea></label></section>`;
}

export function numbersHtml(item, platform) {
  if (item.posts[platform].status !== 'posted') return '';
  return `<section class="card-sec"><h3 class="sec-title">${em('📈')}Numbers</h3>${statsBlock(item, platform)}</section>`;
}

export function engineHtml(item) {
  if (item.channel !== 'next-word') return '';
  const pr = item.production || {};
  const row = (l, v) => `<div class="kv"><span class="label">${l}</span><span>${v ? esc(v) : '<span class="faint">None</span>'}</span></div>`;
  return `<section class="card-sec"><h3 class="sec-title">${em('⚙️')}From the engine</h3>${row('Stage', pr.stage)}${row('Next step', pr.next)}${row('Blocked by', pr.blocked_by)}</section>`;
}

export function footHtml(item, platform) {
  const st = item.posts[platform].status;
  if (st === 'posted') return '';
  const label = platformLabel(item.channel, platform);
  return st === 'skipped'
    ? `<button class="btn btn-quiet" data-act="unskip" data-id="${esc(item.id)}" data-p="${esc(platform)}">Unskip this video on ${esc(label)}</button>`
    : `<button class="btn btn-quiet" data-act="skip" data-id="${esc(item.id)}" data-p="${esc(platform)}">${em(EMOJI.st.skipped)}Skip this video on ${esc(label)}</button>`;
}

export function bodyHtml(item, platform, copy, expanded, free) {
  return `${tabsHtml(item, platform)}
    ${statusLarge(item, platform, youtubeBlock(item, platform) + instagramBlock(item, platform))}
    ${copyHtml(item, platform, copy, expanded)}
    ${whenHtml(item, platform, free)}
    ${checklistHtml(item, platform)}
    ${linkNotesHtml(item, platform)}
    ${numbersHtml(item, platform)}
    ${engineHtml(item)}
    <div class="card-foot">${footHtml(item, platform)}</div>`;
}
