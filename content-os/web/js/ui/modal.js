// Centred modals. Esc closes the top one (main.js asks hasModal / closeTop before closing the drawer).

import { onClick } from './actions.js';
import { icon } from './icons.js';
import { esc } from '../util.js';

export const modalHead = (title) => `<div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-act="modal-close" aria-label="Close">${icon('close', 18)}</button></div>`;

const stack = [];
const root = () => document.getElementById('modal-root');

export function hasModal() { return stack.length > 0; }

/** Show HTML in a modal. Returns { close, el }. onClose runs once when it goes away. */
export function showModal(html, { cls = '', label = 'Dialog', onClose } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>`;
  const entry = { wrap, onClose, opener: document.activeElement };
  stack.push(entry);
  root().appendChild(wrap);
  wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) closeEntry(entry); });
  requestAnimationFrame(() => {
    wrap.classList.add('is-in');
    const first = wrap.querySelector('[data-autofocus]') || wrap.querySelector('input, button, select, textarea');
    if (first) first.focus();
  });
  return { close: () => closeEntry(entry), el: wrap.firstElementChild };
}

function closeEntry(entry) {
  const i = stack.indexOf(entry);
  if (i < 0) return;
  stack.splice(i, 1);
  entry.wrap.classList.remove('is-in');
  setTimeout(() => entry.wrap.remove(), 160);
  if (entry.opener && entry.opener.isConnected && typeof entry.opener.focus === 'function') entry.opener.focus();
  if (entry.onClose) entry.onClose();
}

export function closeTop() {
  if (stack.length) closeEntry(stack[stack.length - 1]);
}

onClick({ 'modal-close': () => closeTop() });

/** A yes/no question. Resolves true when the owner confirms. */
export function confirmBox(title, message, okLabel = 'Yes') {
  return new Promise((resolve) => {
    let answered = false;
    const m = showModal(`${modalHead(title)}<div class="modal-body"><p>${esc(message)}</p></div>
      <div class="modal-foot"><button class="btn" data-act="modal-close">Cancel</button>
      <button class="btn btn-primary" id="confirm-ok" data-autofocus>${esc(okLabel)}</button></div>`,
    { cls: 'modal-sm', label: title, onClose: () => { if (!answered) resolve(false); } });
    m.el.querySelector('#confirm-ok').addEventListener('click', () => { answered = true; resolve(true); m.close(); });
  });
}
