// Event delegation. Elements carry data-act="name"; modules register handlers by event type and name.
// No inline onclick anywhere.

const table = { click: new Map(), change: new Map(), input: new Map(), focusout: new Map(), keydown: new Map(), submit: new Map() };

export function on(type, act, fn) { table[type].set(act, fn); }
export function onClick(acts) { for (const [k, fn] of Object.entries(acts)) on('click', k, fn); }
export function onChange(acts) { for (const [k, fn] of Object.entries(acts)) on('change', k, fn); }

function dispatch(type, e) {
  let el = e.target instanceof Element ? e.target : null;
  while (el && el !== document.body) {
    const act = el.dataset && el.dataset.act;
    const fn = act ? table[type].get(act) : null;
    if (fn && fn(el, e) !== false) return;
    if (type === 'click' && el.hasAttribute('data-stop')) return; // controls inside a clickable row
    el = el.parentElement;
  }
}

for (const type of Object.keys(table)) {
  document.addEventListener(type, (e) => dispatch(type, e), type === 'focusout');
}
