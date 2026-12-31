// Real photos in the cartoon world (Short 3): paper-sticker cut-outs and cards that move, scale and tilt.
// Rules: never animate a real face (no mouths, eyes, expressions, invented actions), never imply an endorsement,
// never show him holding a product, and every frame that shows a photo gets its credit slip (credits() from PHOTO.used).
// Files are the Short 1 cut-outs (../photo/, copied from preview1/photo). Loaded after shots.js, before short.js.
const PHI = {};
const PHOTO = {
  on: true, used: new Set(),
  files: { speed: 'speed_cut.png', arcade: 'speed_card.png' },
  credit: { speed: ['PHOTO Chin Yu Chu', 'CC BY-SA 2.0, cut out'], arcade: ['PHOTO James Parker', 'CC BY 2.0'] },
  face: { speed: [.445, .5] },        // nose position as a fraction of the sticker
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
// a card: rounded frame in a scene colour with the face cut-out inside, centred at (x, y). zoom > 1 = closer on the face.
function card(x, y, w, h, rot = 0, o = {}) {
  at(x, y, o.s || 1, rot, () => {
    const lw = o.lw || 9, r = o.round ? w / 2 : w * .08;
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + w * .03, -h / 2 + w * .045, w, h, r); ctx.fill(); }
    if (o.frame !== false) R(-w / 2 - (o.border || 0), -h / 2 - (o.border || 0), w + 2 * (o.border || 0), h + 2 * (o.border || 0), r + (o.border || 0), o.frameCol || C.paper, lw);
    const p = R(-w / 2, -h / 2, w, h, r, o.bg || C.sky, lw);
    clip(p, () => {
      dots(-w / 2, -h / 2, w, h, Math.max(10, w / 18), 'rgba(5,5,5,.14)', (a, b) => b * .95 - .15);
      if (o.rays) for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,249,236,.22)'; ctx.beginPath(); ctx.moveTo(0, h * .1); ctx.arc(0, h * .1, w * 1.6, i * TAU / 12, i * TAU / 12 + .24); ctx.fill(); }
      const im = PHI.speed, iw = Math.max(w, h * .78) * (o.zoom || 1), ih = iw * im.height / im.width, f = PHOTO.face.speed;
      const cy = (o.zoom || 1) > 1.3 ? h * .02 : Math.max(h / 2 - ih * (1 - f[1]), h * .02);
      PHOTO.used.add('speed'); ctx.drawImage(im, -iw * f[0], cy - ih * f[1], iw, ih);
      if (o.inner) o.inner();
    });
    R(-w / 2, -h / 2, w, h, r, null, lw);
  });
}
// clip tiles show the real face instead of the drawn streamer (as in Short 1)
const TILE_DRAWN = tile, ZOOM = [1.0, 1.5, 1.15, 1.32, .95, 0, 1.7, 1.22];
tile = function (x, y, w, h, k, rot = 0, o = {}) {
  if (!PHOTO.on) return TILE_DRAWN(x, y, w, h, k, rot, o);
  const kk = ((k % 8) + 8) % 8, m = MOMENTS[kk], lw = o.lw || 7;
  at(x, y, o.s || 1, rot, () => {
    if (o.shadow) { ctx.fillStyle = 'rgba(5,5,5,.28)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 9, -h / 2 + 12, w, h, w * .09); ctx.fill(); }
    const p = R(-w / 2, -h / 2, w, h, w * .09, o.bg || m.bg, lw);
    clip(p, () => {
      const u = w / 360;
      dots(-w / 2, -h / 2, w, h, 20 * u + 5, 'rgba(5,5,5,.16)', (a, b) => b * .95 - .15);
      if (kk % 3 === 0) for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,249,236,.22)'; ctx.beginPath(); ctx.moveTo(0, h * .1); ctx.arc(0, h * .1, w * 1.6, i * TAU / 12, i * TAU / 12 + .24); ctx.fill(); }
      if (!ZOOM[kk]) {
        const im = PHI.arcade; PHOTO.used.add('arcade'); const s = Math.max(w / 400, h / 440) * 1.04; ctx.drawImage(im, 26, 26, 400, 440, -200 * s, -220 * s, 400 * s, 440 * s);
      } else {
        const im = PHI.speed, iw = Math.max(w, h * .78) * ZOOM[kk], ih = iw * im.height / im.width, f = PHOTO.face.speed;
        const cy = ZOOM[kk] > 1.3 ? h * .02 : Math.max(h / 2 - ih * (1 - f[1]), h * .02);
        PHOTO.used.add('speed'); ctx.drawImage(im, -iw * f[0], cy - ih * f[1], iw, ih);
      }
      if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(-w / 2, -h / 2, w, h); }
      if (!o.bare) { ctx.fillStyle = 'rgba(5,5,5,.55)'; ctx.fillRect(-w / 2, h / 2 - h * .075, w, h * .075); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, h / 2 - h * .075, w * (.2 + .6 * rnd(k)), h * .075); }
    });
    R(-w / 2, -h / 2, w, h, w * .09, null, lw);
    if (o.play) { E(0, 0, w * .16, w * .16, C.cream, lw); P(`M${-w * .045},${-w * .075} L${w * .085},0 L${-w * .045},${w * .075}Z`, C.ink, 3); }
  });
};
// credit slips, top right, for every photo drawn in this frame (Inter ExtraBold 32 px, the spec minimum)
function credits() {
  let y = 196; for (const k of ['speed', 'arcade']) { if (!PHOTO.used.has(k)) continue; const [a, b] = PHOTO.credit[k];
    at(1032, y, 1, .8, () => { ctx.font = '800 32px Body'; const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width) + 36;
      ctx.fillStyle = 'rgba(5,5,5,.3)'; ctx.fillRect(-w + 6, -36 + 7, w, 86); R(-w, -36, w, 86, 6, C.paper, 4);
      text(a, -18, -14, 32, C.ink, { align: 'right', font: 'Body', weight: 800 }); text(b, -18, 24, 32, C.grey, { align: 'right', font: 'Body', weight: 800 }); });
    y += 98; }
}
