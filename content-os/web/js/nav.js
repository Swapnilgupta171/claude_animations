// The URL hash holds the view and the open card:
//   #tonight  #pipeline  #insights  #home  #home/2026-11-20  #calendar/2026-11-16  #calendar/m/2026-11  #library  #posted
//   plus ?item=<id>&p=<platform> for the drawer.

export const VIEWS = ['tonight', 'pipeline', 'insights', 'home', 'calendar', 'library', 'posted'];
let onRoute = () => {};

export function setRouteHandler(fn) { onRoute = fn; }

export function parseHash() {
  const raw = location.hash.replace(/^#/, '');
  const [path, q] = raw.split('?');
  const segs = path.split('/').filter(Boolean);
  const view = VIEWS.includes(segs[0]) ? segs[0] : 'tonight';
  const params = new URLSearchParams(q || '');
  return { view, arg: segs.slice(1).join('/') || null, item: params.get('item'), p: params.get('p') };
}

export function buildHash({ view, arg, item, p }) {
  let h = `#${view}${arg ? '/' + arg : ''}`;
  if (item) {
    const q = new URLSearchParams({ item });
    if (p) q.set('p', p);
    h += '?' + q.toString();
  }
  return h;
}

function write(h, replace) {
  if (replace) {
    history.replaceState(null, '', h);
    onRoute();
  } else if (location.hash === h) {
    onRoute();
  } else {
    location.hash = h;
  }
}

/** Go to a view. The open card stays open only when asked to. */
export function go(view, arg = null, { keepCard = false, replace = false } = {}) {
  const cur = parseHash();
  write(buildHash({ view, arg, item: keepCard ? cur.item : null, p: keepCard ? cur.p : null }), replace);
}

export function openCard(id, p = null) {
  const cur = parseHash();
  write(buildHash({ view: cur.view, arg: cur.arg, item: id, p }), true);
}

export function closeCard() {
  const cur = parseHash();
  if (cur.item) write(buildHash({ view: cur.view, arg: cur.arg }), true);
}
