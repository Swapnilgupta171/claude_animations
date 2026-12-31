// D2 parts: people seen from BEHIND and from ABOVE, plus paper hands. No face needed, so they don't depend on the
// front rig. Same material and tokens as people.js (hair, coat, scarf, skin from the live palette).
import { ctx, TAU, clamp, lerp, rnd } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';
import { tok } from '/engine/core/people.js';

const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };

// ───────────────────────── a paper hand ─────────────────────────
/**
 * A hand seen from the back: palm + four fingers lying together + thumb. Fingers point along `ang`.
 * o: { curl 0..1 (fingers fold out of sight, e.g. round a cup), thumb ±1 (which side), z, color, spread }
 */
export function hand(x, y, ang, s, o = {}) {
  const skin = o.color || P.skin, z = o.z ?? 0.7, curl = o.curl ?? 0, th = o.thumb ?? 1, sp = o.spread ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s * th);
  // wrist (joins the cuff)
  sheet(closedSmooth([[-96, -24], [-30, -28], [-30, 26], [-96, 22]]), shade(skin, -0.04), { z, seed: 979, grain: 0.45, tex: 'paper', rim: 0.8 });
  // thumb (under the palm edge, curving forward)
  sheet(closedSmooth([[-14, 18], [24, 30], [62, 44], [86, 46], [92, 36], [70, 24], [30, 10], [-4, 4]]), shade(skin, -0.03), { z, seed: 980, grain: 0.45, tex: 'paper', rim: 1 });
  // fingers: slim tapered felt pieces that overlap a little, fanned a hair; little finger (−y) to index (+y)
  const L = [70, 92, 100, 92].map((l) => l * (1 - curl * 0.7));
  for (let f = 0; f < 4; f++) {
    const fy = -30 + f * 17 + (f - 1.5) * sp * 6, l = L[f], fw = [9, 10.5, 11, 10.5][f];
    ctx.save(); ctx.translate(26, fy); ctx.rotate((f - 1.5) * 0.04);
    sheet(closedSmooth([[0, -fw], [l * 0.55, -fw * 0.95], [l - 6, -fw * 0.75], [l + 2, 0], [l - 6, fw * 0.75], [l * 0.55, fw * 0.95], [0, fw]]), mix(skin, P.blush, 0.04 * f),
      { z: z + 0.01, seed: 981 + f, grain: 0.4, tex: 'paper', rim: 0.9, shadowScale: 0.45 });
    ctx.restore();
  }
  // back of the hand: a smaller rounded piece narrowing to the wrist, over the finger roots
  const palm = closedSmooth([[-40, -26], [6, -38], [40, -34], [50, -6], [46, 22], [10, 32], [-40, 22]]);
  sheet(palm, skin, { z: z + 0.02, seed: 985, grain: 0.45, tex: 'paper', rim: 1.2 });
  ctx.save(); ctx.clip(palm); softSpot(36, -8, 34, P.blush, 0.16); ctx.restore();
  ctx.restore();
}

/** A coat sleeve from a (shoulder) to b (wrist) with a cuff; returns nothing. w = width at the shoulder. */
export function sleeve(a, b, w, o = {}) {
  const coat = o.color || P.coat, z = o.z ?? 0.6, bend = o.bend ?? 0;
  const mx = (a[0] + b[0]) / 2 + bend * (b[1] - a[1]) * 0.25, my = (a[1] + b[1]) / 2 - bend * (b[0] - a[0]) * 0.25;
  sheet(ribbon([a, [mx, my], b], (u) => lerp(w, w * 0.72, u)), coat, { z, seed: o.seed ?? 960, grain: 0.9 });
  const dx = b[0] - mx, dy = b[1] - my, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  sheet(ribbon([[b[0] - ux * 26, b[1] - uy * 26], [b[0] + ux * 4, b[1] + uy * 4]], w * 0.8), o.cuff || shade(coat, 0.1), { z: z + 0.01, seed: (o.seed ?? 960) + 1, grain: 0.9, rim: 1 });
}

// ───────────────────────── seen from behind ─────────────────────────
/**
 * Wren (or anyone long-haired) from behind. Origin = the nape, where the neck meets the shoulders; s = 1 is the same
 * size as person() at s = 1 (head ~300 px). o: { tilt (rad, + leans right), scarf (default true), hairColor, coat,
 * coatLight, legs (draw legs + shoes below a knee-length coat), armR / armL: [x, y] target for the hand in LOCAL units,
 * light: [lx, ly, k] a light source behind/in front that rims the hair edge, flow, muted }
 */
export function backFigure(x, y, s, t, o = {}) {
  const z = o.z ?? 0.5, flow = o.flow ?? 0.5, breathe = Math.sin(t * TAU / 4.6 + (o.phase ?? 0)) * (o.breathe ?? 1);
  const C = (c, fb) => { const v = tok(c ?? fb, null); return o.muted ? mix(v, P.wall, o.muted) : v; };
  const hairC = C(o.hairColor, P.hair), hairL = C(o.hairLight, P.hairLight), coat = C(o.coat, P.coat), coatL = C(o.coatLight, P.coatLight), skin = C(o.skin, P.skin);
  const tilt = (o.tilt ?? 0) + Math.sin(t * 0.45 + (o.phase ?? 0)) * 0.01;
  const len = o.coatLen ?? 1150, hairLen = o.hairLen ?? 300;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wv = (i, amp, sp = 0.9) => Math.sin(t * sp + i * 0.8) * amp * flow;

  // feet: slippers peeking under an ankle-length coat (o.feet), or legs + shoes under a knee coat (o.legs)
  if (o.feet || o.legs) {
    const leg = C(o.legColor, (p) => shade(p.coat, -0.15)), shoe = C(o.shoe, (p) => mix(p.cream, p.earth, 0.5)), L = o.legs ? 360 : 0;
    for (const sd of [-1, 1]) {
      if (L) sheet(closedSmooth([[sd * 44 - 48, len - 60], [sd * 44 + 48, len - 60], [sd * 48 + 38, len + L], [sd * 48 - 38, len + L]]), leg, { z: z - 0.02, seed: 1000 + sd, grain: 0.8 });
      sheet(closedSmooth([[sd * 70 - 70, len + L - 20], [sd * 70 + 70, len + L - 20], [sd * 70 + 84, len + L + 70], [sd * 70 - 84, len + L + 70]]), shoe, { z: z - 0.01, seed: 1003 + sd, grain: 0.6 });
    }
  }
  // arms reaching out (drawn under the coat body so the shoulder seam hides the root)
  for (const [key, sd] of [['armL', -1], ['armR', 1]]) {
    const tg = o[key]; if (!tg) continue;
    sleeve([sd * 220, 120], [tg[0], tg[1]], 116, { color: coat, z: z - 0.01, seed: 1010 + sd, bend: sd * 0.4 });
    hand(tg[0], tg[1], Math.atan2(tg[1] - 120, tg[0] - sd * 220), 1.05, { z: z, curl: o.curl ?? 0.4, thumb: -sd, color: skin });
  }
  // coat: a soft A-line from the shoulders, not a cloak
  ctx.save(); ctx.translate(0, breathe * 2.2);
  const body = closedSmooth([[-70, -14], [-200, 4], [-272, 80], [-292, 260], [-286, len * 0.6], [-300, len], [300, len], [286, len * 0.6], [292, 260], [272, 80], [200, 4], [70, -14]]);
  sheet(body, coat, { z, seed: 1020, grain: 0.9 });
  // key light top-left: the left shoulder panel is a lighter felt piece; a centre-back seam piece
  sheet(closedSmooth([[-190, 18], [-262, 96], [-280, 300], [-272, len * 0.62], [-226, len * 0.64], [-200, 340], [-140, 80]]), coatL, { z: z + 0.02, seed: 1021, grain: 0.9 });
  sheet(closedSmooth([[-20, 330], [20, 330], [26, len], [-26, len]]), shade(coat, -0.08), { z: z + 0.015, seed: 1022, grain: 0.9, rim: 0.8 });
  ctx.restore();
  // neck
  sheet(closedSmooth([[-48, -110], [48, -110], [54, 10], [-54, 10]]), shade(skin, -0.12), { z: z + 0.02, seed: 1030, grain: 0.5, tex: 'paper' });

  // side locks of hair: tucked INSIDE the scarf (the wrap is drawn over them)
  if ((o.hair ?? 'long') === 'long') for (const sd of [-1, 1]) sheet(closedSmooth([[sd * 80, -160], [sd * 150, -150], [sd * 200, -60], [sd * 232 + wv(4, 8) * sd, 40], [sd * 200, 70], [sd * 150, 20], [sd * 100, -60]]), hairC, { z: z + 0.1, seed: 1060 + sd, grain: 0.75, rim: 1.4 });
  // scarf: from behind it's a thick roll wider than the hair, so the red shows on both sides; one tail hangs down the back
  if (o.scarf !== false) {
    ctx.save(); ctx.translate(0, breathe * 2);
    const tail = []; for (let i = 0; i <= 8; i++) { const u = i / 8; tail.push([168 + u * 26 + Math.sin(t * 1.1 + u * 2.2) * 14 * u * flow, 20 + u * 380]); }
    sheet(ribbon(tail, (u) => lerp(104, 118, u)), P.scarf, { z: z + 0.05, seed: 1040 });
    sheet(ribbon(tail.slice(6), (u) => lerp(40, 66, u)), P.scarfDark, { z: z + 0.06, seed: 1041, rim: 1 });
    sheet(closedSmooth([[-240, 10], [-200, -60], [-90, -96], [90, -96], [200, -60], [244, 8], [226, 70], [110, 96], [-110, 96], [-226, 70]]), P.scarf, { z: z + 0.07, seed: 1042 });
    sheet(closedSmooth([[-232, 44], [-110, 66], [110, 66], [236, 42], [226, 72], [110, 100], [-110, 100], [-226, 72]]), P.scarfDark, { z: z + 0.08, seed: 1043, rim: 1 });
    sheet(closedSmooth([[-200, -40], [-90, -76], [60, -80], [-60, -58], [-180, -20]]), P.scarfLight, { z: z + 0.081, seed: 1044, rim: 0, noShadow: true });
    ctx.restore();
  }

  // head group (tilts from the nape)
  ctx.save(); ctx.translate(0, -40); ctx.rotate(tilt); ctx.translate(0, 40);
  // ears peek out at the sides, and the head under the hair (skin) shows as a thin centre part
  for (const sd of [-1, 1]) sheet(ell(sd * 160, -170, 24, 36, sd * 0.2), shade(skin, -0.06), { z: z + 0.08, seed: 1050 + sd, grain: 0.5, tex: 'paper' });
  sheet(ell(0, -210, 150, 150), shade(skin, -0.1), { z: z + 0.085, seed: 1051, grain: 0.5, tex: 'paper', noShadow: true });
  const long = (o.hair ?? 'long') === 'long', tw = wv(3, 10);
  // three felt locks: one over each shoulder (they fall forward, so they stop at the shoulder line) and one down the back;
  // the gaps between them show the neck and the red scarf wrap
  if (long) {
    sheet(closedSmooth([[-80, -120], [-90, 40], [-82, hairLen * 0.6], [-64 + tw, hairLen], [-10 + tw, hairLen + 26], [40 + tw, hairLen + 12], [70, hairLen * 0.6], [86, 40], [80, -120]]), hairC, { z: z + 0.1, seed: 1063, grain: 0.75, rim: 1.4 });
  }
  // the crown in two halves, parted in the middle
  const halfL = closedSmooth([[-6, -352], [-92, -334], [-150, -266], [-162, -170], [-146, -92], [-96, -66], [-36, -70], [-8, -180]]);
  const halfR = closedSmooth([[6, -352], [92, -334], [150, -266], [162, -170], [146, -92], [96, -66], [36, -70], [8, -180]]);
  sheet(halfL, mix(hairC, hairL, 0.12), { z: z + 0.11, seed: 1061, grain: 0.75, rim: 1.4 });
  sheet(halfR, hairC, { z: z + 0.11, seed: 1062, grain: 0.75, rim: 1.4 });
  const crown = new Path2D(); crown.addPath(halfL); crown.addPath(halfR);
  // strands: lighter cut ribbons following each half and down the locks (lit side left is brighter)
  const strand = (pts, w, a, sd) => sheet(ribbon(pts, (u) => w * (1 - u * 0.7)), mix(hairL, hairC, a), { z: z + 0.12, seed: sd, rim: 0, noShadow: true, grain: 0.4 });
  strand([[-14, -340], [-80, -316], [-126, -250], [-140, -160], [-150, -60]], 10, 0.05, 1064);
  strand([[-14, -300], [-56, -270], [-74, -190], [-70, -90]], 7, 0.25, 1065);
  strand([[14, -340], [80, -316], [126, -250], [140, -160], [150, -60]], 8, 0.4, 1066);
  if (long) { strand([[-40, -60], [-46, 80], [-40, 220 + wv(1, 8)]], 8, 0.25, 1067); strand([[30, -60], [36, 100], [30, 240 + wv(2, 8)]], 6, 0.45, 1068); }
  if (o.light) { const [lx, ly, k] = o.light; ctx.save(); ctx.clip(crown); softSpot(lx, ly, 220, P.cream, 0.28 * k); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}

// ───────────────────────── seen from above ─────────────────────────
/**
 * A seated person seen from directly above. Origin = centre of the head; she faces `ang` (radians, 0 = right,
 * PI/2 = down the frame). s = 1: head ~250 px across. o: { hair 'long'|'bun'|'short'|'tufts', scarf, coat, coatLight,
 * hairColor, hands: [[x,y],[x,y]] in FRAME coords (null = no arms), curl, bow 0..1 (head bowed: crown moves forward),
 * muted, star 0..1 (a soft light leaking from under the scarf at the chest) }
 */
export function topFigure(x, y, s, ang, t, o = {}) {
  const z = o.z ?? 0.55, C = (c, fb) => { const v = tok(c ?? fb, null); return o.muted ? mix(v, P.wall, o.muted) : v; };
  const hairC = C(o.hairColor, P.hair), hairL = C(o.hairLight, P.hairLight), coat = C(o.coat, P.coat), coatL = C(o.coatLight, P.coatLight), skin = C(o.skin, P.skin);
  const br = Math.sin(t * TAU / 4.6 + (o.phase ?? 0)), bow = o.bow ?? 0, hairK = o.hair ?? 'long';
  // arms first (they go under the shoulders), in frame coords
  if (o.hands) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const sh = (sd) => [x + (-40 * ca - sd * 230 * -sa) * s, y + (-40 * sa + sd * 230 * ca) * s];
    o.hands.forEach((hp, i) => {
      if (!hp) return; const sd = i ? 1 : -1, a = sh(sd);
      sleeve(a, hp, 112 * s, { color: coat, z: z - 0.02, seed: 1100 + i, bend: sd * 0.25 });
      hand(hp[0], hp[1], Math.atan2(hp[1] - a[1], hp[0] - a[0]), 0.74 * s, { z: z + 0.01, curl: o.curl ?? 0.2, thumb: sd, color: skin });
    });
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  // shoulders + back (behind = −x)
  ctx.save(); ctx.scale(1 + br * 0.008, 1 + br * 0.012);
  const back = closedSmooth([[30, -250], [-40, -290], [-170, -270], [-250, -170], [-270, 0], [-250, 170], [-170, 270], [-40, 290], [30, 250], [60, 120], [70, 0], [60, -120]]);
  sheet(back, coat, { z, seed: 1110, grain: 0.9 });
  sheet(closedSmooth([[20, -240], [-40, -276], [-150, -258], [-210, -190], [-150, -150], [-60, -170], [10, -170]]), coatL, { z: z + 0.02, seed: 1111, grain: 0.9 });
  ctx.restore();
  // long hair down the back
  if (hairK === 'long') sheet(closedSmooth([[-10, -112], [-150, -122], [-262, -96 + Math.sin(t * 0.8) * 4], [-300, -30], [-306, 40], [-262, 100], [-150, 118], [-10, 110]]), hairC, { z: z + 0.04, seed: 1112, grain: 0.75 });
  // scarf ring (red) around the neck + the knot and tail lying forward on the chest
  if (o.scarf) {
    const ring = new Path2D(); ring.ellipse(10, 0, 150, 178, 0, 0, TAU); ring.ellipse(10, 0, 92, 120, 0, 0, TAU, true);
    sheet(ring, P.scarf, { z: z + 0.06, seed: 1113 });
    sheet(ribbon([[100, -60], [150, -80], [196, -76 + Math.sin(t * 0.9) * 4]], (u) => lerp(70, 84, u)), P.scarfDark, { z: z + 0.07, seed: 1114, rim: 1 });
    if (o.star) { softSpot(170, 40, 90, P.cream, 0.3 * o.star); softSpot(170, 40, 40, P.blush, 0.25 * o.star); }
  }
  // head: crown of hair seen from above; a bowed head shows a sliver of brow/nose skin in front
  const hx = bow * 22;
  if (bow > 0.05 || o.face) sheet(ell(hx + 92, 0, 40, 62), skin, { z: z + 0.07, seed: 1115, grain: 0.5, tex: 'paper' });
  for (const sd of [-1, 1]) sheet(ell(hx + 10, sd * 116, 20, 30), shade(skin, -0.06), { z: z + 0.07, seed: 1116 + sd, grain: 0.5, tex: 'paper' });
  const head = ell(hx, 0, 124, 118);
  sheet(head, hairC, { z: z + 0.09, seed: 1118, grain: 0.75, rim: 1.4 });
  if (hairK === 'bun') sheet(circlePath(hx - 70, 0, 56), shade(hairC, 0.06), { z: z + 0.11, seed: 1119 });
  // strands swirl out from the crown (a felt whorl reads "top of a head", not a ball)
  ctx.save(); ctx.clip(head);
  const cr = [hx - 30, 8];
  for (let k = 0; k < 9; k++) {
    const a0 = (k / 9) * TAU + 0.3, pts = [];
    for (let j = 0; j <= 6; j++) { const u = j / 6, a = a0 + u * 0.9, r = 10 + u * 150; pts.push([cr[0] + Math.cos(a) * r, cr[1] + Math.sin(a) * r * 0.95]); }
    sheet(ribbon(pts, (u) => (hairK === 'short' || hairK === 'tufts' ? 9 : 6) * (1 - u * 0.6)), mix(hairL, hairC, 0.2 + 0.6 * rnd(k + (o.seed ?? 0))), { z: z + 0.1, seed: 1120 + k, rim: 0, noShadow: true, grain: 0.4 });
  }
  if (o.light) softSpot(o.light[0], o.light[1], 160, P.cream, 0.25 * (o.light[2] ?? 1));
  ctx.restore();
  ctx.restore();
}
