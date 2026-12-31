// Still harness for the storyboard only: scene + caption + source label + paper grain at the picked moment.
const GH = {}; let LIST = [];
async function load(meta, list) {
  LIST = list; for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  for (const k in meta) { const img = new Image(); img.src = '../assets/ghost/' + k + '.png'; await img.decode(); GH[k] = { ...meta[k], img }; }
  ctx = document.getElementById('c').getContext('2d');
}
function look(i, u) {
  const s = LIST[i], a = s.caption; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); SH.cue = s.cues ? { [s.id]: s.cues } : {};
  SH[s.id]((u === undefined ? s.still : u) * s.d, s.d); if (s.source) source(s.source); caption(a.words, a.key, { x: a.x, y: a.y, size: a.size }); finish();
  return document.getElementById('c').toDataURL('image/png');
}
