// The edit: runs every shot on the timeline, adds mascot acting, captions, source labels and impacts.
const FPS = 30, GH = {}, IMG = {}, SPI = {}; let META, TL, LIST, CAPS, SPR, T = 0;
const eOut = u => 1 - (1 - clamp(u)) ** 3, eIn = u => clamp(u) ** 3;
const bump = (t, t0, d = .35) => t < t0 || t > t0 + d ? 0 : sin((t - t0) / d * Math.PI);
const wobble = (t, t0, f = 26, d = 7) => t < t0 ? 0 : sin((t - t0) * f) * Math.exp(-(t - t0) * d);
// line id -> caption groups. * marks the yellow key word. Words are matched in order to the spoken words, so each pops when it is said.
const SAY = {
  a1: 'EXPEDIA*|sponsored a|TWELVE-HOUR*|livestream', a2: 'And gave him|NO* script',
  b1: 'April|2026*', b2: 'They make|IShowSpeed*|their OFFICIAL*|travel PARTNER*', b3: 'and send him|ISLAND* hopping|across the|CARIBBEAN*',
  b4: 'NO* script', b5: 'No REQUIRED*|product|PLACEMENT*', b6: "That's from|EXPEDIA'S* own|communications|BOSS*",
  c1: 'Sounds|INSANE*|right?', c2: "You HIRE* a man|who's FAMOUS*|for CHAOS*", c3: 'and you|just...|let him|GO?*',
  d1: 'WELL*', d2: 'They also built|a WAR*|ROOM*', d3: "That's their|WORD*",
  d4: 'People|watching the|STREAM*|picking out|the SAFEST*|moments|to post|on SOCIAL*',
  e1: 'So WHY*|let him|run WILD*', e2: "Because the|STREAM*|isn't|the AD*", e3: 'The STREAM*|is the|MINE*', e4: 'The CLIPS*|are the|GOLD*',
  f1: 'He gets to be|CHAOS*|for TWELVE*|hours', f2: 'They ONLY*|need the|GOOD* bits',
  g1: 'OLD* ads|said|BOOK*|NOW*', g2: 'The NEW* one|just looks|like a GUY*|having a|REALLY* good|VACATION*' };
const SHAKE = [['s02', 'script', 9], ['s06', 'place', 7], ['s09', 'chaos', 12], ['s11', 'war', 8], ['s14', 'isnt', 7], ['s16', 'gold', 7], ['s19', 'book', 8], ['s20', 'vac', 9, .05]];
let HITS = [], ACC = [];
function setup() {
  CAPS = []; const all = TL.words;
  for (const s of LIST) for (const id of s.voice) { if (!SAY[id]) continue; const ws = all.filter(w => w.line === id); let k = 0;
    for (const g of SAY[id].split('|')) { const q = g.split(' ').map(x => { const w = ws[k++], hot = x.endsWith('*'); if (!w) throw Error('caption words ' + id); if (hot) ACC.push(w.t0); return { s: hot ? x.slice(0, -1) : x, hot, t0: w.t0, t1: w.t1 }; }); CAPS.push({ q, shot: s, a: q[0].t0 - .04, last: q[q.length - 1].t1 }); }
    if (k !== ws.length) throw Error('caption count ' + id + ' ' + k + ' ' + ws.length); }
  CAPS.forEach((c, i) => { const n = CAPS[i + 1]; c.b = Math.min(n ? n.a : 1e9, c.last + (n ? .5 : 9), c.shot.t0 + c.shot.d + (n ? 0 : 9)); });
  for (const [id, k, a, off = 0] of SHAKE) { const s = LIST.find(q => q.id === id); HITS.push([s.t0 + s.cues[k] + off, a, id]); }
}
function captions() {
  for (const c of CAPS) { if (T < c.a || T >= c.b) continue; const p = c.shot.caption, size = p.size;
    ctx.font = `900 ${size}px Cap`; const gap = size * .36, w = c.q.map(q => ctx.measureText(q.s).width), tot = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1), f = Math.min(1, 790 / tot);
    at(p.x, p.y, f, 0, () => { let X = -tot / 2; c.q.forEach((q, j) => { const t0 = q.t0 - .035, u = (T - t0) / .15, cx = X + w[j] / 2; X += w[j] + gap; if (u < 0) return; const s = lerp(.55, 1, outBack(u, 2.6));
      if (q.hot) at(cx, 0, s * (1 + bump(T, t0 + .16, .2) * .04), -2.2 - (1 - clamp(u)) * 8, () => { R(-w[j] / 2 - 24, -size * .57, w[j] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q.s, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else at(cx, (1 - clamp(u)) * 24, s, 0, () => text(q.s, 0, 4, size, C.paper, { font: 'Cap', lw: 26 })); }); }); }
}
// canvas sprite from the rig (pivot at x, y)
function sprite(n, x, y, s, r) { const p = SPR[n]; at(x, y, s, r, () => ctx.drawImage(SPI[n], -p[0], -p[1])); }
// acting on top of the lip-synced frames: a small hop and squash on every stressed word.
// o.front(): drawn in the ghost's own space (rig canvas units, origin = tail tip), so props stay in his hands.
window.mascot = (key, x, y, s, r, o = {}) => {
  let n = Math.round(T * FPS); const k0 = n; while (!IMG[key + '_' + n] && Math.abs(n - k0) < 40) n += n > k0 ? -(n - k0) * 2 : -(n - k0) * 2 + 1; const k = key + '_' + n, m = META[k], im = IMG[k]; if (!im) throw Error('no mascot frame ' + key + ' ' + k0);
  let hop = 0, sq = o.sq || 0, tilt = 0; const big = key === 'why' || key === 'vac' ? .35 : 1; ACC.forEach((a, i) => { hop += bump(T, a - .03, .24) * 26 * big; sq += wobble(T, a + .17, 24, 10) * .07 * big; tilt += bump(T, a - .03, .4) * (i % 2 ? 2.4 : -2.4) * big; });
  GH[key] = { img: im, ax: m[0], ay: m[1], scale: m[2] };
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 190 * m[2] * s * (1 - hop / 90), 24 * m[2] * s, 0, 0, TAU); ctx.fill(); }
  at(x, y - hop, [1 + sq, 1 - sq], tilt, () => { ghost(key, 0, 0, s, r, { ...o, shadow: false }); if (o.front) at(0, 0, s * m[2], r, o.front); });
};
function drawShot(i) {
  const s = LIST[i], t = T - s.t0; SH.cue = { [s.id]: s.cues }; let sx = 0, sy = 0, z = i ? 1 + .09 * Math.exp(-t * 15) : 1;
  for (const [a, amp, id] of HITS) if (id === s.id) { sx += wobble(T, a, 46, 9) * amp; sy += wobble(T, a, 38, 9) * amp * 1.4; if (T >= a) z += .02 * Math.exp(-(T - a) * 8); }
  ctx.save(); ctx.translate(540 + sx, 860 + sy); ctx.scale(z + Math.abs(sx) / 500, z + Math.abs(sx) / 500); ctx.translate(-540, -860); SH[s.id](Math.max(0, t), s.d); ctx.restore();
  if (s.source) { const u = outBack((t - .3) / .28, 1.4); if (t > .3) { ctx.save(); ctx.translate(-700 * (1 - u), 0); source(s.source); ctx.restore(); } }
}
function scene() {
  let i = LIST.length - 1; while (T < LIST[i].t0 - .005) i--;
  drawShot(i); captions();
}
async function load(meta, tl, list, spr) {
  META = meta; TL = tl; LIST = list; SPR = spr || {}; for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  for (const n in SPR) { const i = new Image(); i.src = '../assets/sprites/' + n + '.png'; await i.decode(); SPI[n] = i; }
  await loadPhotos(); ctx = document.getElementById('c').getContext('2d'); setup();
}
async function frame(n) {
  T = n / FPS; for (const k in IMG) if (Math.abs(+k.split('_')[1] - n) > 3) delete IMG[k];
  await Promise.all(LIST.filter(s => s.mascot.key && T >= s.t0 - .05 && T < s.t0 + s.d + .5).map(async s => { for (const q of [n, n - 1, n + 1]) { const k = s.mascot.key + '_' + q; if (IMG[k]) return; if (!META[k]) continue; const i = new Image(); i.src = '../assets/g/' + k + '.png'; await i.decode(); IMG[k] = i; return; } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); PHOTO.used.clear(); scene(); ctx.setTransform(1, 0, 0, 1, 0, 0); credits(); finish(); return document.getElementById('c').toDataURL('image/jpeg', .95);
}
