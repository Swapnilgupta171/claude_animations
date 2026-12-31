// THE DOOR moment: 10 PM, in bed. We are the one holding it: two mitten hands (pyjama sleeves) lift the locked Door card
// up over the duvet, under a bedside lamp. Palms behind the card's sides, thumbs wrapped round its edges onto the front.
// The card is the exact growth.js face (parts/door_card.js copy); only where it lives is new.
// Round 2: it has to read as BED at a glance: a lampshade glowing top right with its warm pool, a pillow with a piped seam,
// the duvet's turned-down fold with the sheet showing, quilted ridges, and the room falling into evening shade.
import { ctx, W, H, clamp, lerp, eio, eo, seg } from '/engine/core/lib.js';
import { wall, P, sheet, mix, shade, softSpot, ribbon, closedSmooth } from '/engine/core/paper.js';
import { doorCard, doorCardSize } from '/d3-objects/parts/door_card.js';
import { hand, thumb } from '/d3-objects/parts/hands.js';
import { cutPoly } from '/d3-objects/parts/sort_objects.js';

export const meta = { title: 'Door: the card in your hands, in bed', palette: 'rose', dur: 7, times: [0.6, 3.5] };
const TEXT = 'WHOSE JOB IS IT | TO KEEP EVERYONE *CALM?';
const WARM = '#FFB866', GOLD = '#FFD58A';

/** A rounded-rect outline as points (for the pillow's piped seam, a felt cord laid along its edge). */
function roundRectPts(x0, y0, x1, y1, r, n = 6) {
  const pts = [], c = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}

function bed(t) {
  const duvet = mix(P.earth, P.cream, 0.3), ridge = shade(duvet, 0.14), crease = mix(shade(duvet, -0.2), P.leaf[1], 0.25);
  const inside = mix(P.leaf[3], P.leaf[2], 0.3), sheetC = mix(P.cream, '#FFFFFF', 0.25);
  // the duvet over her legs, running away up the frame: one broad soft surface with big slow folds (the knees under it)
  sheet(closedSmooth([[-120, 40], [W * 0.5, 20], [W + 120, 60], [W + 120, H + 120], [-120, H + 120]]), duvet, { z: 0.3, seed: 1801, grain: 0.85 });
  const folds = [[[-80, 520], [260, 380], [600, 330], [900, 380], [1180, 300]], [[-80, 900], [240, 820], [520, 760], [820, 820], [1180, 760]], [[-80, 1260], [300, 1180], [640, 1200], [1180, 1110]]];
  folds.forEach((pts, i) => {
    sheet(ribbon(pts.map(([x, y]) => [x, y + 40]), (u) => 34 * Math.sin(Math.PI * u) + 8), crease, { z: 0.31 + i * 0.01, seed: 1810 + i, rim: 0, grain: 0.7, noShadow: true });
    sheet(ribbon(pts, (u) => 120 * Math.sin(Math.PI * u) + 20), ridge, { z: 0.315 + i * 0.01, seed: 1815 + i, rim: 1.4, grain: 0.8 });
  });
  // the turned-down top of the duvet, nearest us: its hem (a stitched band) lies across the lap, the inside of the cover
  // shows, it rolls over at the fold, and the sheet is under it
  sheet(cutPoly([[-120, 1660], [W + 120, 1630], [W + 120, H + 120], [-120, H + 120]], 10), sheetC, { z: 0.34, seed: 1830, tex: 'paper', grain: 0.55 });
  const band = closedSmooth([[-140, 1430], [300, 1395], [700, 1415], [W + 140, 1370], [W + 140, 1650], [700, 1700], [300, 1690], [-140, 1710]]);
  sheet(band, inside, { z: 0.38, seed: 1831, tex: 'paper', grain: 0.7, rim: 1.4 });
  ctx.save(); ctx.clip(band); softSpot(540, 1450, 520, shade(inside, -0.3), 0.18); ctx.restore();
  sheet(ribbon([[-120, 1446], [300, 1412], [700, 1432], [W + 120, 1388]], 30), shade(inside, -0.1), { z: 0.385, seed: 1832, rim: 1, grain: 0.6 });   // the hem band
  sheet(ribbon([[-120, 1700], [300, 1682], [700, 1690], [W + 120, 1642]], 40), shade(inside, 0.08), { z: 0.39, seed: 1833, rim: 1.4, grain: 0.7 });   // the rolled fold
  // a pillow propped at the right edge, in the lamp's light: plump, with a piped seam round its edge
  const pc = mix(P.cream, P.leaf[3], 0.5);
  ctx.save(); ctx.translate(1010, 640); ctx.rotate(0.14);
  const pil = closedSmooth([[-230, -300], [0, -330], [230, -300], [270, 0], [230, 300], [0, 330], [-230, 300], [-262, 0]]);
  sheet(pil, pc, { z: 0.42, seed: 1820, tex: 'paper', grain: 0.7 });
  ctx.save(); ctx.clip(pil); softSpot(-60, -140, 260, '#FFF6EE', 0.12); softSpot(40, 220, 260, shade(pc, -0.35), 0.24); ctx.restore();
  const seam = roundRectPts(-218, -292, 218, 292, 74); seam.push(seam[0]);
  sheet(ribbon(seam, 12), shade(pc, -0.16), { z: 0.425, seed: 1821, rim: 0.6, grain: 0.5, shadowScale: 0.3 });
  ctx.restore();
}
/** The bedside lamp, top right: the underside of a felt shade glowing, a warm pool falling on the bed. */
function lamp(t) {
  const fl = 1 + Math.sin(t * 0.6) * 0.03;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  softSpot(880, 300, 760 * fl, WARM, 0.2); softSpot(720, 760, 520, GOLD, 0.07); softSpot(940, 130, 240, GOLD, 0.2);
  ctx.restore();
  const shadeC = mix(P.cream, GOLD, 0.35);
  sheet(cutPoly([[760, -60], [1140, -60], [1180, 170], [700, 170]], 14), shadeC, { z: 0.6, seed: 1860, tex: 'paper', grain: 0.6 });
  sheet(closedSmooth([[704, 166], [940, 150], [1176, 166], [1150, 196], [940, 206], [730, 196]]), mix(GOLD, '#FFF4DC', 0.5), { z: 0.61, seed: 1861, rim: 0.6, grain: 0.4, shadowScale: 0.4 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(940, 200, 260, GOLD, 0.35 * fl); ctx.restore();
}

export function draw(t) {
  wall(t);
  bed(t);
  // the rest of the room falls into evening shade toward the bottom left
  ctx.save(); const g = ctx.createRadialGradient(860, 380, 160, 760, 700, 1500), d = P.shadow; g.addColorStop(0, `rgba(${d[0]},${d[1]},${d[2]},0)`); g.addColorStop(0.45, `rgba(${d[0]},${d[1]},${d[2]},0.3)`); g.addColorStop(1, `rgba(${d[0]},${d[1]},${d[2]},0.72)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  lamp(t);
  // the hands lift the card into view, then hold it still (long enough to screenshot), breathing a little
  const up = eo(seg(t, 0, 1.3)), br = Math.sin(t * 1.0) * 5;
  const cx = 540, cy = lerp(1560, 880, up) + br, rot = lerp(0.08, -0.03, up);
  const sz = doorCardSize(TEXT), sc = 0.84, hw = sz.hw * sc, hh = sz.hh * sc;
  const sleeve = mix(P.leaf[1], P.coatLight, 0.45), hs = 1.3;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  // the palms, behind the card, straddling its two side edges low down (half of each palm shows past the edge)
  for (const sx of [-1, 1]) hand(sx * (hw - 4), hh + 120, -sx * 0.12, hs, { side: sx > 0 ? -1 : 1, sleeve, sleeveLen: 900, seed: sx > 0 ? 1850 : 1830, flat: true, z: 0.8 });
  ctx.save(); ctx.scale(sc, sc); doorCard(TEXT, { kicker: 'A QUESTION TO ASK' }); ctx.restore();
  // the thumbs: rooted on the palm just outside each edge, wrapping round onto the card's face, pointing in and up
  for (const sx of [-1, 1]) {
    thumb(sx * (hw + 18), hh - 34, -sx * 0.95, 1.3, { seed: sx > 0 ? 1871 : 1870, z: 0.95 });
    // the soft shadow the thumb pad casts on the card is from sheet(); a touch of warm light from the lamp on the right one
  }
  ctx.restore();
}
