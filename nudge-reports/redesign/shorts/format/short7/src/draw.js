// Drawing vocabulary for the Shorts look: flat colour, thick ink, halftone shading.
// Everything is code-drawn on a 1080x1920 canvas so scenes can move at any time t.
const W = 1080, H = 1920;
const C = {
  ink: '#050505', paper: '#FEF2E1', cream: '#FEECD5', red: '#F40414', yellow: '#FCDC04', sky: '#4CBCFC',
  brown: '#945434', orange: '#FF4007',
  // shades of the same hues (shadow sides, night, wood). No new hues.
  redD: '#B3020E', redDD: '#6E0109', yellowD: '#E2A900', skyD: '#1F86C9', skyL: '#BFE6FE', navy: '#123454', night: '#0B2138',
  creamD: '#F1D9B4', creamDD: '#D9B98A', brownD: '#6B3A22', grey: '#5B5349',
  skin: ['#F2B98A', '#C98352', '#8A5130', '#F7CFA6', '#A86A40', '#5F3822'],
};
let ctx;
let SK = false;               // sketch mode: used for ALLEGED content (dashed pencil, no colour)
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const outBack = (u, k = 1.7) => { u = clamp(u) - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
const spring = (u, f = 9, d = 6) => u <= 0 ? 0 : 1 - Math.exp(-d * u) * cos(f * u);
const rnd = n => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function at(x, y, s, r, fn) {  // local transform
  ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r * Math.PI / 180);
  if (Array.isArray(s)) ctx.scale(s[0], s[1]); else if (s !== 1) ctx.scale(s, s);
  fn(); ctx.restore();
}
function paint(p, fill, lw = 8, stroke = C.ink) {
  if (SK) {
    if (fill && fill !== C.ink) { ctx.fillStyle = '#FFFDF5'; ctx.fill(p); }
    if (fill === C.ink) { ctx.save(); ctx.clip(p); hatch(); ctx.restore(); }
    ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#2b2722';
    ctx.lineWidth = Math.max(4.5, lw * .8); ctx.setLineDash([40, 9]); ctx.stroke(p);
    ctx.setLineDash([]); ctx.save(); ctx.translate(4, -3); ctx.globalAlpha *= .4; ctx.lineWidth *= .6; ctx.stroke(p); ctx.restore();
    return;
  }
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (lw) { ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(p); }
}
function hatch() {
  ctx.strokeStyle = 'rgba(43,39,34,.75)'; ctx.lineWidth = 4;
  for (let i = -2200; i < 2200; i += 13) { ctx.beginPath(); ctx.moveTo(i, -1100); ctx.lineTo(i - 900, 1100); ctx.stroke(); }
}
const P = (d, fill, lw, stroke) => { const p = new Path2D(d); paint(p, fill, lw, stroke); return p; };
function R(x, y, w, h, r, fill, lw, stroke) { const p = new Path2D(); p.roundRect(x, y, w, h, r); paint(p, fill, lw, stroke); return p; }
function E(x, y, rx, ry, fill, lw, stroke, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); paint(p, fill, lw, stroke); return p; }
function L(d, lw = 8, stroke = C.ink) { const p = new Path2D(d); paint(p, null, lw, stroke); }
function clip(p, fn) { ctx.save(); ctx.clip(p); fn(); ctx.restore(); }
// a halftone field: r(u,v) in 0..1 gives dot size
function dots(x, y, w, h, step, col, r, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = col; ctx.beginPath();
  let row = 0;
  for (let j = y; j <= y + h + step; j += step * .5, row++) for (let i = x + (row % 2 ? step / 2 : 0); i <= x + w + step; i += step) {
    const k = clamp(r((i - x) / w, (j - y) / h)) * step * .52; if (k > .8) { ctx.moveTo(i + k, j); ctx.arc(i, j, k, 0, TAU); }
  }
  ctx.fill(); ctx.restore();
}
function limb(x0, y0, cx, cy, x1, y1, w, fill, lw = 8) {   // noodle arm / leg / cable
  const d = `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`;
  const p = new Path2D(d); ctx.lineCap = 'round';
  if (SK) { ctx.lineWidth = w + 6; ctx.strokeStyle = '#2b2722'; ctx.stroke(p); ctx.lineWidth = w; ctx.strokeStyle = '#FEF8EC'; ctx.stroke(p); return; }
  ctx.lineWidth = w + lw * 2; ctx.strokeStyle = C.ink; ctx.stroke(p); ctx.lineWidth = w; ctx.strokeStyle = fill; ctx.stroke(p);
}
function text(s, x, y, size, fill = C.ink, o = {}) {
  ctx.save(); ctx.font = `${o.weight || 900} ${size}px ${o.font || 'Sign'}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  if (o.sp) ctx.letterSpacing = o.sp + 'px';
  if (o.lw) { ctx.lineJoin = 'round'; ctx.lineWidth = o.lw; ctx.strokeStyle = o.stroke || C.ink; ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore(); return w;
}

// ------------------------------------------------------------------ people
// Our own cast: tall soft-square heads, cream almond eyes (same family as the ghost's), mitten hands.
// Origin = base of the neck. A standing figure is about 800 units tall.
function face(o) {
  const sk = o.skin || C.skin[0], lk = o.look || [0, 0], m = o.mouth || 'smile', b = o.brow || 0, bl = o.blink || 0;
  if (!o.noears) { E(-98, -112, 22, 28, sk, 8); E(98, -112, 22, 28, sk, 8); }
  const head = P('M-94,-130 C-96,-215 -62,-236 0,-236 C62,-236 96,-215 94,-130 C93,-50 66,-8 0,-8 C-66,-8 -93,-50 -94,-130Z', sk, 9);
  if (!SK && o.shade !== false) clip(head, () => dots(18, -236, 90, 240, 11, 'rgba(110,1,9,.34)', (u, v) => u * 1.05 - .28));
  if (o.cheek) { ctx.globalAlpha = .5; E(-58, -78, 20, 12, C.red, 0); E(58, -78, 20, 12, C.red, 0); ctx.globalAlpha = 1; }
  const wide = o.wide || 1;
  for (const s of [-1, 1]) {
    const ex = 42 * s, ey = -122, rx = 27, ry = 34 * wide;
    if (bl > .8) { L(`M${ex - 26},${ey + 6} q26,18 52,0`, 8); continue; }
    const e = E(ex, ey, rx, ry, '#FFF9EC', 7);
    clip(e, () => {
      E(ex + lk[0] * 13, ey + lk[1] * 15, 12, 16, C.ink, 0);
      const cut = (o.lid || 0); if (cut) { R(ex - 40, ey - ry - 6, 80, ry * 2 * cut + 6, 0, sk, 7); }
    });
    if (o.lid) E(ex, ey, rx, ry, null, 7);
    L(`M${ex - 30},${ey - ry - 12 - b * 10 + s * b * -8 + (o.angry ? -s * -10 : 0)} q30,${-16} 60,${(o.angry ? s * -20 : 0)}`, 12);
  }
  L(`M${lk[0] * 8 - 6},-100 q16,16 -4,24`, 6);
  const mx = lk[0] * 8, my = -46;
  if (m === 'smile') L(`M${mx - 30},${my - 4} q30,26 60,0`, 8);
  else if (m === 'flat') L(`M${mx - 24},${my} l48,0`, 8);
  else if (m === 'smirk') L(`M${mx - 26},${my + 2} q30,14 56,-14`, 8);
  else if (m === 'frown') L(`M${mx - 26},${my + 8} q26,-22 52,0`, 8);
  else if (m === 'whistle') E(mx + 6, my, 9, 11, C.ink, 4);
  else if (m === 'o') { E(mx, my, 18, 24, C.ink, 5); E(mx, my + 12, 10, 8, C.red, 0); }
  else if (m === 'open' || m === 'yell') {
    const k = m === 'yell' ? 1.35 : 1, q = P(`M${mx - 36 * k},${my - 16 * k} q36,10 ${72 * k},0 q-2,${50 * k} ${-36 * k},${52 * k} q-${34 * k},-2 -${36 * k},-${52 * k}z`, C.ink, 6);
    clip(q, () => { E(mx, my + 34 * k, 24 * k, 16 * k, C.red, 0); R(mx - 32 * k, my - 18 * k, 64 * k, 15 * k, 4, '#FFF9EC', 0); });
  }
  return head;
}
function hairBack(o) {
  const h = o.hair, c = o.hairCol || C.ink;
  if (h === 'long') P('M-104,-160 C-120,-262 120,-262 104,-160 C126,-60 128,10 112,40 L-112,40 C-128,10 -126,-60 -104,-160Z', c, 8);
  if (h === 'curls') for (const [x, y, r] of [[-92, -150, 46], [-84, -214, 50], [-30, -252, 54], [36, -252, 54], [88, -210, 50], [94, -146, 46], [-96, -90, 34], [96, -88, 34]]) E(x, y, r, r, c, 8);
  if (h === 'bun') { E(0, -268, 46, 42, c, 8); }
}
function hairFront(o) {
  const h = o.hair, c = o.hairCol || C.ink;
  if (h === 'spike') {
    P('M-108,-150 L-138,-216 L-98,-214 L-112,-284 L-52,-252 L-34,-326 L8,-262 L62,-318 L66,-250 L128,-266 L98,-212 L136,-190 L100,-146 C86,-196 40,-186 14,-206 C-10,-178 -70,-196 -108,-150Z', c, 9);
  } else if (h === 'long') P('M-98,-140 C-104,-238 -40,-250 4,-246 C70,-248 104,-220 98,-140 C80,-196 30,-200 -10,-206 C-30,-180 -80,-184 -98,-140Z', c, 8);
  else if (h === 'curls') P('M-98,-150 C-108,-278 108,-278 98,-150 C80,-182 60,-164 44,-186 C24,-164 -4,-170 -18,-188 C-40,-164 -76,-176 -98,-150Z', c, 0);
  else if (h === 'short') P('M-100,-130 C-114,-250 -30,-258 10,-252 C90,-256 112,-200 98,-130 C92,-170 84,-190 60,-194 L-54,-194 C-86,-190 -92,-160 -100,-130Z', c, 8);
  else if (h === 'side') P('M-100,-138 C-112,-248 -20,-268 50,-250 C104,-240 108,-180 98,-140 C84,-186 40,-206 -30,-196 C-62,-192 -88,-176 -100,-138Z', c, 8);
  else if (h === 'bun') P('M-98,-140 C-108,-284 108,-284 98,-140 C70,-200 -70,-200 -98,-140Z', c, 8);
  else if (h === 'beanie') { P('M-104,-166 C-112,-292 112,-292 104,-166Z', c, 9); R(-114, -186, 228, 44, 20, c, 9); for (let i = -90; i <= 90; i += 30) L(`M${i},-176 v24`, 5); }
  else if (h === 'cap') { P('M-102,-168 C-108,-282 108,-282 102,-168Z', c, 9); P('M-20,-178 C50,-196 150,-188 176,-160 C140,-150 40,-150 -20,-156Z', c, 9); E(0, -262, 12, 8, c, 7); }
  else if (h === 'bald') L('M30,-216 q24,4 34,20', 6);
}
function person(o) {
  const s = o.s || 1;
  at(o.x, o.y, o.flip ? [-s, s] : s, o.rot || 0, () => {
    const c = o.top || C.red, cd = o.topD || C.redD, sk = o.skin || C.skin[0];
    const legs = o.legs !== false;
    if (legs) {
      const p = o.pants || C.ink;
      for (const q of [-1, 1]) { const kx = 52 * q; limb(kx, 250, kx + (o.step || 0) * q * 20, 360, kx + (o.step || 0) * q * 30, 470, 52, p, 8);
        P(`M${kx + (o.step || 0) * q * 30 - 34},472 q-2,44 4,46 l70,0 q10,-34 -26,-38 l-8,-14z`, o.shoes || '#FFF9EC', 8); }
    }
    hairBack(o);
    if (o.armsBack) o.armsBack();
    if (o.handsBehind) for (const q of [-1, 1]) limb(q * 88, 60, q * 200, 170, q * 60, 220, 44, c, 8);
    const body = P('M-62,-6 C-108,4 -120,46 -120,130 L-108,284 Q0,308 108,284 L120,130 C120,46 108,4 62,-6 Q0,30 -62,-6Z', c, 9);
    if (!SK) clip(body, () => { dots(0, 0, 150, 320, 13, cd, (u, v) => u * 1.3 - .35 + v * .2); if (o.print) o.print(); });
    if (o.hood) { P('M-78,-10 Q-60,48 0,52 Q60,48 78,-10 Q40,24 0,24 Q-40,24 -78,-10Z', cd, 8); L('M-22,46 v46', 6, '#FFF9EC'); L('M22,46 v40', 6, '#FFF9EC'); }
    if (!o.noneck) R(-26, -26, 52, 46, 14, sk, 0);
    at(0, 0, 1, o.tilt || 0, () => { face(o); hairFront(o); if (o.headgear) o.headgear(); });
    const arm = (side, a) => { if (!a) return; const sx = side * 96, sy = 58, [hx, hy, bend = 60] = a; const mx = (sx + hx) / 2 + side * bend, my = (sy + hy) / 2 + 30;
      limb(sx, sy, mx, my, hx, hy, 44, c, 8); if (a[3] !== 'none') hand(hx, hy, sk, a[4] || 0, side, a[3]); };
    if (o.held) o.held('back');
    if (!o.handsBehind) { arm(-1, o.armL || [-142, 260, 20]); arm(1, o.armR || [142, 260, 20]); }
    if (o.held) o.held('front');
  });
}
function hand(x, y, sk, r = 0, side = 1, kind = 'mitt', s = 1) {
  at(x, y, [side * s, s], r * side, () => {
    if (kind === 'point') { P('M-26,10 C-30,-20 -10,-26 0,-24 L4,-78 Q14,-94 26,-78 L28,-14 C40,6 30,38 4,38 C-14,38 -24,30 -26,10Z', sk, 8); return; }
    if (kind === 'open') { P('M-30,16 C-34,-4 -52,-28 -38,-38 C-26,-44 -20,-24 -14,-18 L-16,-62 Q-6,-76 4,-62 L6,-24 L16,-60 Q28,-72 34,-56 L28,-14 L44,-34 Q58,-38 54,-22 C46,6 36,40 4,42 C-14,42 -26,32 -30,16Z', sk, 7); return; }
    P('M-30,4 C-32,-24 -8,-36 10,-30 C36,-24 40,10 26,28 C10,44 -26,36 -30,4Z', sk, 8); P('M-20,-14 C-34,-34 -20,-46 -8,-36 C0,-28 -2,-12 -6,-4', sk, 8);
  });
}
// The generic streamer: silhouette first (yellow spikes + red headphones), so he reads at tile size.
function headphones(col = C.red, d = C.redD) {
  limb(-104, -130, 0, -372, 104, -130, 18, col, 7);
  for (const s of [-1, 1]) { R(s * 104 - 26, -166, 52, 92, 24, d, 8); R(s * 104 - (s > 0 ? 26 : 6), -154, 32, 68, 14, col, 6); }
}
const STREAMER = { skin: C.skin[0], hair: 'spike', hairCol: C.yellow, top: C.sky, topD: C.skyD, hood: true, headgear: headphones };
const streamer = o => person({ ...STREAMER, ...o });

// a clip tile: tiny scene with the streamer; k picks one of 8 different moments
const MOMENTS = [
  { bg: C.red, mouth: 'yell', wide: 1.2, brow: 1 }, { bg: C.sky, mouth: 'open', tilt: -14, top: C.red, topD: C.redD, hoodless: 1 },
  { bg: C.yellow, mouth: 'frown', lid: .35, brow: -1, tear: 1, top: C.red, topD: C.redD, hairCol: C.yellow }, { bg: C.navy, mouth: 'o', wide: 1.35, brow: 2 },
  { bg: '#FFF9EC', mouth: 'smirk', lid: .4, look: [.8, 0] }, { bg: C.redD, mouth: 'open', tilt: 16, look: [-.6, -.5], arms: 1 },
  { bg: C.skyD, mouth: 'yell', close: 1, wide: 1.3 }, { bg: C.yellowD, mouth: 'smile', blink: 1, tilt: -8 },
];
function tile(x, y, w, h, k, rot = 0, o = {}) {
  const m = MOMENTS[((k % 8) + 8) % 8], lw = o.lw || 7;
  at(x, y, o.s || 1, rot, () => {
    if (o.shadow) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 9, -h / 2 + 12, w, h, w * .09); ctx.fill(); }
    const p = R(-w / 2, -h / 2, w, h, w * .09, m.bg, lw);
    clip(p, () => {
      const u = w / 360;
      dots(-w / 2, -h / 2, w, h, 20 * u + 5, 'rgba(5,5,5,.16)', (a, b) => b * .95 - .15);
      if (k % 3 === 0) for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,249,236,.22)'; ctx.beginPath(); ctx.moveTo(0, h * .1); ctx.arc(0, h * .1, w * 1.6, i * TAU / 12, i * TAU / 12 + .24); ctx.fill(); }
      const s = (m.close ? 1.55 : 1.02) * u;
      streamer({ x: 0, y: h * (m.close ? .34 : .2), s, legs: false, ...m, armL: m.arms ? [-150, -190, 40, 'open'] : [-150, 330, 20, 'none'], armR: (k % 4 === 0 || m.arms) ? [160, -180, 40, 'open'] : [150, 330, 20, 'none'] });
      if (m.tear) for (const q of [-1, 1]) P(`M${q * 42 * s},${h * .2 - 92 * s} q${q * 60 * s},20 ${q * 50 * s},${190 * s}`, null, 16 * u, C.sky);
      if (!o.bare) { ctx.fillStyle = 'rgba(5,5,5,.55)'; ctx.fillRect(-w / 2, h / 2 - h * .075, w, h * .075); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, h / 2 - h * .075, w * (.2 + .6 * rnd(k)), h * .075); }
    });
    R(-w / 2, -h / 2, w, h, w * .09, null, lw);
    if (o.play) { E(0, 0, w * .16, w * .16, C.cream, lw); P(`M${-w * .045},${-w * .075} L${w * .085},0 L${-w * .045},${w * .075}Z`, C.ink, 3); }
  });
}

// ------------------------------------------------------------------ props
function scissors(x, y, s, r, open = 18, col = C.red, holder) {
  at(x, y, s, r, () => {
    for (const q of [-1, 1]) at(0, 0, 1, q * open, () => {
      at(0, 0, [q, 1], 0, () => { P('M-14,20 L-12,-262 Q-4,-304 14,-256 L18,20Z', '#E9EEF2', 8); L('M3,-20 L2,-226', 4, '#9DB3C2'); });
      E(q * 30, 132, 50, 66, null, 34, C.ink, q * .25); E(q * 30, 132, 50, 66, null, 18, col, q * .25); L(`M0,10 L${q * 8},74`, 34); L(`M0,10 L${q * 8},76`, 18, col);
    });
    E(0, 0, 15, 15, C.yellow, 7);
    if (holder) holder();
  });
}
function phone(x, y, w, h, r, fn, body = C.ink) {
  at(x, y, 1, r, () => {
    R(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, w * .14, body, 9);
    if (body === C.ink) R(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, w * .125, null, 3, '#5B5349');
    const p = R(-w / 2, -h / 2, w, h, w * .1, C.paper, 0); clip(p, fn);
  });
}
function star(x, y, r, fill = C.yellow, lw = 7, n = 4, k = .32, rot = 0) {
  let d = ''; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2 + rot, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + (x + cos(a) * q) + ',' + (y + sin(a) * q); } P(d + 'Z', fill, lw);
}
function ghost(key, x, y, s = 1, r = 0, o = {}) {      // anchor: tail tip (canvas 640,1208)
  const g = GH[key]; if (!g) throw Error('ghost image missing: ' + key);
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 16, 190 * g.scale * s, 24 * g.scale * s, 0, 0, TAU); ctx.fill(); }
  at(x, y, s, r, () => ctx.drawImage(g.img, -g.ax, -g.ay));
}

// ------------------------------------------------------------------ fixed layers
// Captions: 1-2 words, cream with an ink outline; the key word is yellow on an ink slab.
const CAP_Y = 1150;
function caption(words, key, o = {}) {
  const y = o.y || CAP_Y, u = o.u === undefined ? 1 : o.u, k = .82 + .18 * outBack(u, 2.4);
  at(o.x || 500, y, k, 0, () => {
    let size = o.size || 104; ctx.font = `900 ${size}px Cap`;
    const gap = size * .36, w = words.map(q => ctx.measureText(q).width), tot = w.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    const f = Math.min(1, 790 / tot); ctx.scale(f, f);
    let x = -tot / 2;
    words.forEach((q, i) => {
      const hot = i === key;
      if (hot) at(x + w[i] / 2, 0, 1, -2.2, () => { R(-w[i] / 2 - 24, -size * .57, w[i] + 48, size * 1.12, 22, C.ink, 5, C.paper); text(q, 0, 4, size, C.yellow, { font: 'Cap' }); });
      else text(q, x + w[i] / 2, 4, size, C.paper, { font: 'Cap', lw: 26 });
      x += w[i] + gap;
    });
  });
}
// Source label: a torn paper slip, always top left, always the same place.
function source(s, o = {}) {
  at(56, 226, 1, -1.2, () => {
    ctx.font = '800 32px Body'; const w = ctx.measureText(s).width + 130;
    P(`M0,-32 L${w},-34 l-9,11 9,11 -9,11 9,11 -9,11 9,11 L0,34Z`, C.paper, 5);
    R(0, -33, 86, 67, 0, C.ink, 5); text('SRC', 43, 2, 28, C.paper, { font: 'Body', weight: 800 });
    text(s, 104, 2, 32, C.ink, { align: 'left', font: 'Body', weight: 800 });
  });
}
function allegedTape(x, y, w, r = -5) {
  at(x, y, 1, r, () => {
    const s = SK; SK = false;
    const p = R(-w / 2, -44, w, 88, 0, C.yellow, 8);
    clip(p, () => { for (let i = -w; i < w; i += 60) { P(`M${i},-46 l26,0 l-22,18 l-26,0z`, C.ink, 0); P(`M${i},46 l26,0 l22,-18 l-26,0z`, C.ink, 0); } });
    text('ALLEGED', 0, 3, 56, C.ink, { sp: 12 }); SK = s;
  });
}
let GRAIN;
function finish() {   // paper tooth over the whole frame
  if (!GRAIN) {
    GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256; const g = GRAIN.getContext('2d'), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd(i * .37) - .5) * 70; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  }
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
}
