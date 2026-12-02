import { esc } from '../util.js';

/** A toast at the bottom centre. kind: 'ok' | 'error'. Gone after 3 s (errors 6 s). */
export function toast(message, kind = 'ok') {
  const root = document.getElementById('toasts');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${kind === 'error' ? 'is-error' : 'is-ok'}`;
  el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  el.innerHTML = `<span>${esc(message)}</span>`;
  root.appendChild(el);
  while (root.children.length > 4) root.firstChild.remove();
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 200);
  }, kind === 'error' ? 6000 : 3000);
}
