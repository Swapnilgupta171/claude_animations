// SORT: the four types on one paper table, camera in close, posed like a group photo you'd tag a friend in.
// Back row: Lantern (lights the whole table) · Curtain (a free-standing curtained nook, drawn to rest, warm behind).
// Front row: Envelope (flap tipping up, pages pushing out) · Sponge (other people's colours soaked in).
// Back-row names hang as tags; front-row names stand as tent cards. Small motions only. Round 2: objects ~1.7x, table fills the frame.
import { ctx, W, H, clamp, lerp, eio, seg } from '/engine/core/lib.js';
import { wall, P, sheet, mix, shade, softSpot } from '/engine/core/paper.js';
import { lantern, envelope, sponge, curtain, placeCard, hangTag, cutPoly } from '/d3-objects/parts/sort_objects.js';

export const meta = { title: 'Sort: the four types on one table', palette: 'plum', dur: 8, times: [1.5, 5.5], caption: 'WHICH ONE ARE YOU?' };

/** Tabletop seen from a little above: a felt plank from its back edge `top` to the frame bottom, with a front lip at `front`. */
export function table(top, front) {
  const c = mix(P.earth, P.coat, 0.32);
  sheet(cutPoly([[-60, top], [W + 60, top], [W + 60, front], [-60, front]], 4), c, { z: 0.42, seed: 1601 });
  softSpot(W / 2, top + 10, 760, shade(P.earth, -0.3), 0.2);   // the far edge sits in shade
  sheet(cutPoly([[-60, front - 4], [W + 60, front - 4], [W + 60, front + 70], [-60, front + 70]], 4), shade(c, -0.2), { z: 0.44, seed: 1602, rim: 1.4 });
  sheet(cutPoly([[-60, front + 66], [W + 60, front + 66], [W + 60, H + 60], [-60, H + 60]], 4), shade(P.wallDeep, -0.25), { z: 0.3, seed: 1603 });
}

export function draw(t) {
  wall(t);
  softSpot(260, 420, 760, '#FFB866', 0.12);
  table(780, 1760);
  const flap = 0.5 - 0.5 * Math.cos(t * 0.8);          // the envelope's flap tips up and settles, the pages push
  const close = eio(seg(t, 2.5, 6.5));                  // the curtain is drawn, slowly
  // back row (bases on the table's far half)
  const L = lantern(262, 905, 1.6, t, { light: 1 });
  const C = curtain(772, 905, 1.3, t, { close: lerp(0.15, 0.85, close) });
  // the lantern's light falls along the table and over the others (the strong one lights everyone)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.save(); ctx.translate(430, 1060); ctx.scale(1, 0.32); softSpot(0, 0, 640, '#FFD58A', 0.2); ctx.restore();
  ctx.restore();
  // front row, in close
  envelope(318, 1335, 1.75, t, { open: flap * 0.9, pages: 3, rise: 150, lean: 0.03 });
  sponge(805, 1340, 1.8, t, { soak: 0.85 });
  // the names: tags hung from the back row, tent cards in front of the front row
  hangTag(262 + 70, L.top + 110, 480, L.top + 150, 'LANTERN', 0.9, { rot: 0.04 });
  hangTag(985, C.rodY - 4, 935, C.rodY + 60, 'CURTAIN', 0.9, { rot: -0.04 });
  placeCard(310, 1408, 'ENVELOPE', 0.95, { rot: 0.015 });
  placeCard(800, 1408, 'SPONGE', 0.95, { rot: -0.012 });
}
