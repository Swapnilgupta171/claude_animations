// The edit: runs every shot on the timeline, adds mascot acting, captions, source labels, impacts, the one showpiece transition.
const FPS = 30, GH = {}, IMG = {}; let META, TL, LIST, CAPS, T = 0;
const eOut = u => 1 - (1 - clamp(u)) ** 3, eIn = u => clamp(u) ** 3;
const bump = (t, t0, d = .35) => t < t0 || t > t0 + d ? 0 : sin((t - t0) / d * Math.PI);
const wobble = (t, t0, f = 26, d = 7) => t < t0 ? 0 : sin((t - t0) * f) * Math.exp(-(t - t0) * d);
// line id -> caption groups. * marks the key word. Words are matched in order to the spoken words, so each pops when it is said.
const SAY = {
  a1: 'You NEVER*|searched for|IShowSpeed*', a2: 'So WHY*|do you know|his FACE?*', b1: 'His SHANGHAI*|stream ran|more than|FIVE* and|a HALF* hours', b2: "You didn't|SIT* through that", b3: "You didn't|HAVE* to",
  c1: 'Somebody|ELSE* did', c2: 'They CUT* out|a few seconds|the LOUDEST*|few|and POSTED* it', c3: 'Then another|ACCOUNT* did it', c4: 'Then ANOTHER*',
  d1: "They're called|CLIPPERS*", d2: 'And this|can be|a PAID* job', d3: 'Digiday says|MARKETERS*|usually PAY*|one to|FIVE* dollars|per THOUSAND*|VIEWS*',
  e1: 'MrBeast?*', e2: 'Bloomberg says|he has|more than|a THOUSAND*|of them', e3: 'And the GUY*|who runs|one BIG*|clipping company|STILL* edits|for SPEED*',
  f1: 'So WHY*|does it work?', f2: 'Because you|NEVER* see|a CAMPAIGN*', f3: 'You see|ONE* face|on FIVE*|different accounts|before LUNCH*', f4: 'And your|BRAIN* goes...|HUH.*', f6: "EVERYONE'S*|watching|this GUY*",
  g1: "You didn't|FIND* him", g2: 'You got|DELIVERED*' };
const SHAKE = [['s01', 'zero', 7], ['s04', 'rip', 8], ['s06', 'loud', 9], ['s08', 'card', 9], ['s09', 'five', 6], ['s11', 'box', 10, .2], ['s15', 'huh', 8], ['s16', 'pop', 11], ['s17', 'label', 8]];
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
  for (const c of CAPS) { if (T < c.a || T >= c.b) continue; const s_ = c.shot, e_ = s_.caption_early, p = e_ && c.a < s_.t0 + (s_.cues.out || 0) ? { ...s_.caption, ...e_, size: s_.caption.size * .8 } : s_.caption, size = p.size;
    ctx.font = `900 ${size}px Cap`; const gap = size * .36, w = c.q.map(q => ctx.measureText(q.s).width), tot = w.reduce((a, b) => a + b, 0) + gap * (w.length - 1), f = Math.min(1, 790 / tot);
    at(p.x, p.y, f, 0, () => { let X = -tot / 2; c.q.forEach((q, j) => { const t0 = q.t0 - .035, u = (T - t0) / .15, cx = X + w[j] / 2; X += w[j] + gap; if (u < 0) return; const s = lerp(.55, 1, outBack(u, 2.6));
      if (q.hot) at(cx, 0, s * (1 + bump(T, t0 + .16, .2) * .04), -2.2 - (1 - clamp(u)) * 8, () => { R(-w[j] / 2 - 24, -size * .57, w[j] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q.s, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else at(cx, (1 - clamp(u)) * 24, s, 0, () => text(q.s, 0, 4, size, C.paper, { font: 'Cap', lw: 26 })); }); }); }
}
// acting on top of the lip-synced frames: a small hop and squash on every stressed word
window.mascot = (key, x, y, s, r, o = {}) => {
  let n = Math.round(T * FPS); const k0 = n; while (!IMG[key + '_' + n] && Math.abs(n - k0) < 40) n += n > k0 ? -(n - k0) * 2 : -(n - k0) * 2 + 1; const k = key + '_' + n, m = META[k], im = IMG[k]; if (!im) throw Error('no mascot frame ' + key + ' ' + k0);
  let hop = 0, sq = 0, tilt = 0; const big = key === 'close' || key === 'who' || key === 'cinema' ? .4 : 1; if (key !== 'crowd') ACC.forEach((a, i) => { hop += bump(T, a - .03, .24) * 26 * big; sq += wobble(T, a + .17, 24, 10) * .07 * big; tilt += bump(T, a - .03, .4) * (i % 2 ? 2.4 : -2.4) * big; });
  GH[key] = { img: im, ax: m[0], ay: m[1], scale: m[2] };
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 190 * m[2] * s * (1 - hop / 90), 24 * m[2] * s, 0, 0, TAU); ctx.fill(); }
  at(x, y - hop, [1 + sq, 1 - sq], tilt, () => ghost(key, 0, 0, s, r, { ...o, shadow: false }));
};
function drawShot(i) {
  const s = LIST[i], t = T - s.t0; SH.cue = { [s.id]: s.cues }; let sx = 0, sy = 0, z = i && s.id !== 's06' ? 1 + .09 * Math.exp(-t * 15) : 1;
  for (const [a, amp, id] of HITS) if (id === s.id) { sx += wobble(T, a, 46, 9) * amp; sy += wobble(T, a, 38, 9) * amp * 1.4; if (T >= a) z += .02 * Math.exp(-(T - a) * 8); }
  ctx.save(); ctx.translate(540 + sx, 860 + sy); ctx.scale(z + Math.abs(sx) / 500, z + Math.abs(sx) / 500); ctx.translate(-540, -860); SH[s.id](Math.max(0, t), s.d); ctx.restore();
  if (s.source) { const u = outBack((t - .3) / .28, 1.4); if (t > .3) { ctx.save(); ctx.translate(-700 * (1 - u), 0); source(s.source); ctx.restore(); } }
}
const SLY = x => 1190 - (x + 60) * .408;      // slice line of the showpiece cut
function scene() {
  let i = LIST.length - 1; while (T < LIST[i].t0 - .005) i--; const s = LIST[i], t = T - s.t0;
  drawShot(i);
  if (s.id === 's06' && t < .44) { const u = clamp((t - .02) / .4) ** 2;       // "cut": the detective picture is sliced in two and falls away
    for (const q of [-1, 1]) at(540 + q * u * 160, 940 + q * u * 1500, 1, q * u * 16, () => { ctx.translate(-540, -940); ctx.save(); ctx.clip(new Path2D(`M-400,${q < 0 ? -300 : 2300} H1500 V${SLY(1500)} L-400,${SLY(-400)}Z`)); drawShot(i - 1); ctx.restore(); L(`M-400,${SLY(-400)} L1500,${SLY(1500)}`, 16, C.cream); }); }
  const s6 = LIST.find(q => q.id === 's06').t0, a = s6 - .3;
  if (T > a && T < s6 + .06) { const x = lerp(-420, 760, ease((T - a) / .28)), e = Math.min(1140, x + 640); L(`M-60,1190 L${e},${SLY(e)}`, 12, '#FFF9EC'); scissors(x, SLY(x), 3, 67.8, lerp(26, 2, eIn((T - a - .14) / .14)), C.red); }
  captions();
}
async function load(meta, tl, list) {
  META = meta; TL = tl; LIST = list; for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  await loadPhotos(); ctx = document.getElementById('c').getContext('2d'); setup();
}
async function frame(n) {
  T = n / FPS; for (const k in IMG) if (Math.abs(+k.split('_')[1] - n) > 3) delete IMG[k];
  await Promise.all(LIST.filter(s => s.mascot.key && T >= s.t0 - .05 && T < s.t0 + s.d + .5).map(async s => { for (const q of [n, n - 1, n + 1]) { const k = s.mascot.key + '_' + q; if (IMG[k]) return; if (!META[k]) continue; const i = new Image(); i.src = '../assets/g/' + k + '.png'; await i.decode(); IMG[k] = i; return; } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); PHOTO.used.clear(); scene(); ctx.setTransform(1, 0, 0, 1, 0, 0); credits(); finish(); return document.getElementById('c').toDataURL('image/jpeg', .95);
}
