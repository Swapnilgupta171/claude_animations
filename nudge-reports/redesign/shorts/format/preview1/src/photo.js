// Real photos in the cartoon world: paper-sticker cut-outs and cards that move, scale and tilt.
// Rules: never animate a real face (no mouths, eyes, expressions, invented actions), never imply an endorsement,
// and every frame that shows a photo gets its credit slip (drawn by credits() from PHOTO.used).
// Files come from ../photo/cutout.py. Loaded after shots.js, before short.js.
const PHI = {};
const PHOTO = {
  on: true, used: new Set(),
  files: { speed: 'speed_cut.png', beast: 'mrbeast_cut.png', arcade: 'speed_card.png' },
  credit: { speed: ['PHOTO Chin Yu Chu', 'CC BY-SA 2.0, cut out'], arcade: ['PHOTO James Parker', 'CC BY 2.0'], beast: ['PHOTO Tyren Redd', 'CC BY 4.0, cut out'] },
  face: { speed: [.445, .5], beast: [.47, .44] },        // nose position as a fraction of the sticker
};
async function loadPhotos() {
  for (const [k, f] of Object.entries(PHOTO.files)) { const i = new Image(); i.src = '../photo/' + f; await i.decode(); PHI[k] = i; }
}
// a sticker, anchored at its bottom centre (x, y), drawn w wide. Flat comic shadow from the alpha.
function photo(key, x, y, w, rot = 0, o = {}) {
  const im = PHI[key]; PHOTO.used.add(key); const h = w * im.height / im.width;
  at(x, y, 1, rot, () => {
    if (o.shadow !== false) { ctx.save(); ctx.shadowColor = 'rgba(5,5,5,.36)'; ctx.shadowOffsetX = w * .022; ctx.shadowOffsetY = w * .03; ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
    else ctx.drawImage(im, -w / 2, -h, w, h);
  });
  return h;
}
// clip tiles everywhere now show the real face instead of the drawn streamer (one face, on every screen)
const TILE_DRAWN = tile, ZOOM = [1.0, 1.5, 1.15, 1.32, .95, 0, 1.7, 1.22];
tile = function (x, y, w, h, k, rot = 0, o = {}) {
  if (!PHOTO.on) return TILE_DRAWN(x, y, w, h, k, rot, o);
  const kk = ((k % 8) + 8) % 8, m = MOMENTS[kk], lw = o.lw || 7;
  at(x, y, o.s || 1, rot, () => {
    if (o.shadow) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 9, -h / 2 + 12, w, h, w * .09); ctx.fill(); }
    const p = R(-w / 2, -h / 2, w, h, w * .09, m.bg, lw);
    clip(p, () => {
      const u = w / 360;
      dots(-w / 2, -h / 2, w, h, 20 * u + 5, 'rgba(5,5,5,.16)', (a, b) => b * .95 - .15);
      if (kk % 3 === 0) for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,249,236,.22)'; ctx.beginPath(); ctx.moveTo(0, h * .1); ctx.arc(0, h * .1, w * 1.6, i * TAU / 12, i * TAU / 12 + .24); ctx.fill(); }
      if (!ZOOM[kk]) {                                   // the 2021 photo, as a plain picture filling the tile
        const im = PHI.arcade; PHOTO.used.add('arcade'); const s = Math.max(w / 400, h / 440) * 1.04; ctx.drawImage(im, 26, 26, 400, 440, -200 * s, -220 * s, 400 * s, 440 * s);
      } else {
        const im = PHI.speed, iw = Math.max(w, h * .78) * ZOOM[kk], ih = iw * im.height / im.width, f = PHOTO.face.speed;
        const cy = ZOOM[kk] > 1.3 ? h * .02 : Math.max(h / 2 - ih * (1 - f[1]), h * .02);   // close: face centred; else bust standing on the tile edge
        PHOTO.used.add('speed'); ctx.drawImage(im, -iw * f[0], cy - ih * f[1], iw, ih);
      }
      if (!o.bare) { ctx.fillStyle = 'rgba(5,5,5,.55)'; ctx.fillRect(-w / 2, h / 2 - h * .075, w, h * .075); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, h / 2 - h * .075, w * (.2 + .6 * rnd(k)), h * .075); }
    });
    R(-w / 2, -h / 2, w, h, w * .09, null, lw);
    if (o.play) { E(0, 0, w * .16, w * .16, C.cream, lw); P(`M${-w * .045},${-w * .075} L${w * .085},0 L${-w * .045},${w * .075}Z`, C.ink, 3); }
  });
};
// 02: his photo rises out of the phone; on "face" it pops a little bigger
PHOTO.feed = t => {
  const face = SH._.at0('s02', 'face', 1.0), rise = outBack(t / .42, 1.5), pop = t > face ? 1 + .1 * Math.exp(-(t - face) * 5) * Math.abs(cos((t - face) * 9)) + .05 * clamp((t - face) / .2) : 1;
  photo('speed', 520, 1060 + (1 - rise) * 520, 640 * pop, 3 + sin(t * 3) * 1.5);
};
// 03: the photo floats over the skyline like the stream's own thumbnail, LIVE tag blinking
PHOTO.road = (t, d) => {
  const u = ease(t / d), rise = (1 - outBack(t / .4, 1.4)) * 700, x = 790 + sin(t * 1.3) * 6, y = 1012 + rise + sin(t * 2.2) * 6, w = 430 * (1 + .05 * u), r = 4 + sin(t * 2) * 1.5;
  const ph = photo('speed', x, y, w, r);
  at(x + w * .36, y - ph * .93, 1, 8 + r, () => { R(-74, -34, 148, 68, 14, C.ink, 6, C.cream); R(-62, -24, 124, 48, 10, (t * 1.6) % 1 < .7 ? C.red : C.redD, 0); text('LIVE', 0, 2, 40, '#FFF9EC'); });
};
// 16: jack-in-the-box: the photo card rides a spring out of the parcel
PHOTO.jack = (x, y, t, g) => {
  const top = y + 4; let p = `M${x},830`; for (let i = 1; i <= 8; i++) p += ` L${x + (i % 2 ? -46 : 46)},${lerp(830, top, i / 8)}`;
  L(p + ` L${x},${top}`, 20); L(p + ` L${x},${top}`, 8, '#E9EEF2');
  photo('speed', x, top + 16, 340, 4 + sin(t * 7) * 6);
};
// 17: on the big phone at the door
PHOTO.screen = t => { const s = new Path2D(); s.roundRect(306, 178, 588, 690, 44); clip(s, () => photo('speed', 600, 836 + Math.abs(sin(t * 4)) * -10, 520, sin(t * 2) * 2, { shadow: false })); };
// 10: a poster of him drops in on "MrBeast?", then pins itself to the top corner when the crowd shows
PHOTO.beast = (t, crowd) => {
  const a = outBack(t / .3, 1.6), b = ease((t - crowd + .15) / .5), x = lerp(560, 836, b), y = lerp(1040, 640, b) - (1 - a) * 900, w = lerp(470, 300, b), r = lerp(-3, 6, b) + sin(t * 3) * 1.2;
  const h = photo('beast', x, y, w, r);
  at(x + sin(r * Math.PI / 180) * h, y - h * .96, 1, 0, () => { E(0, 0, 20, 20, C.red, 6); E(-6, -6, 6, 6, '#FFF9EC', 0); });
};
// credit slips, top right, for every photo drawn in this frame (Inter ExtraBold 32 px, the spec minimum)
function credits() {
  let y = 196; for (const k of ['speed', 'arcade', 'beast']) { if (!PHOTO.used.has(k)) continue; const [a, b] = PHOTO.credit[k];
    at(1032, y, 1, .8, () => { ctx.font = '800 32px Body'; const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) + 36;
      ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-w + 6, -36 + 7, w, 86); R(-w, -36, w, 86, 6, C.paper, 4);
      text(a, -18, -14, 32, C.ink, { align: 'right', font: 'Body', weight: 800 }); text(b, -18, 24, 32, C.grey, { align: 'right', font: 'Body', weight: 800 }); });
    y += 98; }
}
