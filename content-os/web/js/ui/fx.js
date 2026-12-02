// Small moments of joy: a confetti burst for "posted", a toast for a new streak day. All of it is skipped under
// prefers-reduced-motion (the words still appear).

const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => mq.matches;

const COLORS = ['var(--st-posted)', 'var(--accent)', 'var(--accent-2)', 'var(--fs)', 'var(--st-planned)', 'var(--st-scheduled)'];

/** Burst of confetti from an element (or a point). Purely decorative. */
export function burst(from, { count = 18, emoji = null } = {}) {
  if (reduced()) return;
  let x, y;
  if (from instanceof Element) {
    const r = from.getBoundingClientRect();
    if (!r.width && !r.height) return;
    x = r.left + r.width / 2; y = r.top + r.height / 2;
  } else if (from) { ({ x, y } = from); } else { x = window.innerWidth / 2; y = window.innerHeight / 3; }
  const layer = document.createElement('div');
  layer.className = 'fx-layer';
  layer.setAttribute('aria-hidden', 'true');
  let html = '';
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const d = 50 + Math.random() * 70;
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 30;
    const rot = Math.round(Math.random() * 540 - 270);
    const c = COLORS[i % COLORS.length];
    html += `<i class="fx-bit${i % 3 === 0 ? ' is-round' : ''}" style="left:${x}px;top:${y}px;--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--rot:${rot}deg;--c:${c};animation-delay:${Math.round(Math.random() * 60)}ms"></i>`;
  }
  if (emoji) html += `<span class="fx-emoji" style="left:${x}px;top:${y}px">${emoji}</span>`;
  layer.innerHTML = html;
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1200);
}

/** Pop one element once (scale with a little overshoot). */
export function pop(el) {
  if (!el || reduced()) return;
  el.classList.remove('fx-pop');
  void el.offsetWidth;
  el.classList.add('fx-pop');
  setTimeout(() => el.classList.remove('fx-pop'), 500);
}
