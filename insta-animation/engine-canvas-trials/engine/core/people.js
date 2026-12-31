// Soft Paper Cut: the cast. One profile rig, many people. Every part is a cut sheet (paper.js sheet()).
// person(x, y, s, t, spec): spec = a PRESET merged with pose fields. Origin = where the jaw meets the neck; at s = 1 the
// head is ~290 px tall. Faces right; facing: -1 mirrors. Colours are palette TOKENS ('coat', 'leaf2', 'earth', '#hex'),
// so a character re-dyes itself when the palette changes.
import { ctx, QA, WHO, TAU, clamp, lerp, rnd } from './lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from './paper.js';

/** Resolve a colour token against the current palette: 'coat' | 'leaf2' | 'earth' | '#hex' | fn(P). */
export function tok(c, fallback) {
  if (c == null) return fallback;
  if (typeof c === 'function') return c(P);
  if (c[0] === '#') return c;
  const m = /^leaf(\d)$/.exec(c);
  if (m) return P.leaf[+m[1]];
  return P[c] ?? fallback;
}

// ───────────── presets (cast) ─────────────
export const PRESETS = {
  girl:   { hair: 'long', scarf: true, coat: 'coat', coatLight: 'coatLight' },
  woman:  { hair: 'bun', scarf: false, collar: true, coat: 'earth', coatLight: (p) => shade(p.earth, 0.12), hairColor: (p) => mix(p.hair, p.earth, 0.25) },
  bob:    { hair: 'bob', scarf: true, scarfColor: 'leaf2', scarfDark: 'leaf1', coat: 'coatLight', coatLight: (p) => shade(p.coatLight, 0.1) },
  // man & boy: layered felt-tuft hair, soft round face, small felt mustache, collared button shirt (after the felt
  // character reference: friendly, simple, warm). Shirt is a light value of the palette, collar cream.
  man:    { hair: 'tufts', mustache: true, nose: 1.12, headK: 1.05, browW: 8, shirt: true, scarf: false, broad: 1.1,
            coat: (p) => mix(p.leaf[3], p.cream, 0.3), coatLight: (p) => mix(p.leaf[3], p.cream, 0.12), collarColor: 'cream', hairColor: (p) => mix(p.hair, p.earth, 0.32) },
  boy:    { hair: 'tufts', young: true, tuft: 0.86, nose: 1.0, browW: 6, shirt: true, scarf: false, blush: 1.1,
            coat: 'leaf2', coatLight: (p) => mix(p.leaf[2], p.cream, 0.15), collarColor: 'cream', hairColor: (p) => mix(p.hair, p.earth, 0.32) },
  bearded:{ hair: 'tufts', beard: true, mustache: true, nose: 1.18, headK: 1.05, browW: 8, shirt: true, scarf: false, broad: 1.12,
            coat: 'earth', coatLight: (p) => shade(p.earth, 0.1), collarColor: 'cream', hairColor: (p) => mix(p.hair, p.earth, 0.2) },
  child:  { hair: 'bob', child: true, beanie: true, scarf: true, scarfColor: 'leaf3', scarfDark: 'leaf2', coat: 'leaf1', coatLight: 'leaf2', blush: 1.2 },
  elder:  { hair: 'bun', elder: true, glasses: true, collar: true, scarf: false, coat: 'coatLight', coatLight: (p) => shade(p.coatLight, 0.12), hairColor: (p) => mix(p.cream, p.earth, 0.35) },
  // a background person: simple, muted, faded toward the wall (no blush, short hair or bun)
  figure: { hair: 'short', scarf: false, collar: true, coat: (p) => mix(p.coat, p.wall, 0.35), coatLight: (p) => mix(p.coatLight, p.wall, 0.35), blush: 0.3, muted: 0.25 }
};

/** Natural blink: ~every 4.3 s, 0.18 s long (offset per person with `phase`). */
export function blinkAt(t, phase = 0) {
  const per = 4.3, ph = (((t + 1.1 + phase) % per) + per) % per;
  return ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI) : 0;
}

/**
 * Draw a person. spec = { preset or fields } + pose:
 *   pose: blink, closed, smile 0..1, sad 0..1, tear 0..1 (a tear sliding down), blush 0..1.6, flow (wind), tilt, breathe, z, facing ±1
 *   look: hair 'long'|'bob'|'bun'|'short'|'none', hairColor, beard, glasses, beanie, collar, scarf, scarfColor, scarfDark,
 *         coat, coatLight, jaw 'soft'|'square', nose (scale), broad (shoulder scale), child, elder, muted (fade to wall)
 */
export function person(x, y, s, t, spec = {}) {
  const o = { ...(PRESETS[spec.preset] || PRESETS.girl), ...spec };
  // a child cast in a scene slot is drawn at CHILD size (2026-11-20): the slot's adult scale shrinks about the coat's
  // bottom edge, so the child stands on the same ground and the head sits about at an adult's chest. Icons and windows
  // that draw the child preset directly at their own small scale are not touched.
  if (o.castChild) { const k = o.childK ?? 0.6, foot = y + 1100 * s; y = foot - (foot - y) * k; s *= k; }
  const muted = o.muted ?? 0;
  const C = (c, fb) => { const v = tok(c, fb); return muted ? mix(v, P.wall, muted) : v; };
  const hairC = C(o.hairColor, P.hair), hairL = C(o.hairLight, P.hairLight), skin = C(o.skin, P.skin);
  const coat = C(o.coat, P.coat), coatL = C(o.coatLight, P.coatLight);
  const scarfC = C(o.scarfColor, P.scarf), scarfD = C(o.scarfDark, P.scarfDark);
  const flow = o.flow ?? 0.6, breathe = Math.sin(t * TAU / 4.2 + (o.phase ?? 0)) * (o.breathe ?? 1);
  const tilt = (o.tilt ?? 0) + Math.sin(t * 0.5 + (o.phase ?? 0)) * 0.012;
  const z = o.z ?? 0.5, broad = o.broad ?? 1, square = o.jaw === 'square', nose = o.nose ?? 1;
  const headK = o.headK ?? (o.child ? 1.28 : o.young ? 1.16 : 1), bodyK = o.bodyK ?? (o.child ? 0.8 : o.young ? 0.86 : 1);
  ctx.save();
  ctx.translate(x, y); ctx.scale(s * (o.facing ?? 1), s);
  if (QA.probe && o[WHO]) {   // kit 3: tell the director where this cast slot's face, chest and eye are (frame coordinates)
    const m = ctx.getTransform(), pt = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f];
    QA.probe.push({ who: o[WHO], face: pt(72, -200), chest: pt(62, 70), eye: pt(98, -180), h: 285 * Math.abs(m.d), f: Math.sign(m.a) || 1 });
  }
  const wv = (i, n, amp, sp = 1.1) => Math.sin(t * sp + i * 0.7) * amp * (i / n) * flow;

  // 1. back hair (long only)
  if (o.hair === 'long') {
    const pts = [[-40, -300], [-150, -250], [-205, -130], [-218, 10], [-245, 140], [-262, 250], [-268, 350]];
    const out = pts.map(([px, py], i) => [px + wv(i, 6, 24) - flow * i * 3, py + wv(i + 3, 6, 8)]);
    const tip = wv(6, 6, 20) - flow * 18;
    const inner = [[-250 + tip, 420], [-195 + tip * 0.7, 445], [-130, 400], [-70, 260], [-30, 100], [0, -40], [40, -200]];
    sheet(closedSmooth([...out, ...inner]), hairC, { z, seed: 11, grain: 0.75, rim: 1.4 });
  }
  // 2. body
  ctx.save(); ctx.translate(0, breathe * 2.5); ctx.scale(broad * bodyK, bodyK);
  sheet(closedSmooth([[-30, 10], [-160, 40], [-245, 140], [-275, 360], [-290, 760], [-300, 1100], [260, 1100], [235, 700], [205, 330], [170, 150], [110, 50], [40, 20]]), coat, { z, seed: 21, grain: 0.9 });
  sheet(closedSmooth([[-150, 150], [-205, 260], [-215, 520], [-180, 820], [-110, 1100], [120, 1100], [80, 760], [40, 430], [-20, 220], [-80, 150]]), coatL, { z: z + 0.05, seed: 22, grain: 0.9 });
  ctx.restore();
  // 3. neck
  sheet(closedSmooth([[-24, -112], [36, -84], [58, 40], [-26, 60]]), shade(skin, -0.08), { z, seed: 31, grain: 0.55 });
  // 3b. collar (instead of a scarf): two folded lapels
  if (o.collar && !o.scarf) {
    ctx.save(); ctx.translate(0, breathe * 2.5); ctx.scale(broad, 1);
    sheet(closedSmooth([[-40, -10], [40, 20], [120, 40], [60, 120], [0, 60], [-60, 40]]), shade(coatL, 0.08), { z: z + 0.1, seed: 33 });
    sheet(closedSmooth([[-60, 0], [-150, 40], [-170, 90], [-80, 80]]), shade(coat, 0.06), { z: z + 0.1, seed: 34 });
    ctx.restore();
  }
  // 3c. shirt: pointed felt collar + button placket
  if (o.shirt && !o.scarf) {
    const cc = C(o.collarColor, P.cream);
    ctx.save(); ctx.translate(0, breathe * 2.5); ctx.scale(broad * bodyK, bodyK);
    for (let k = 0; k < 4; k++) sheet(circlePath(150 - k * 4, 130 + k * 90, 7), cc, { z: z + 0.08, seed: 35 + k, rim: 0.5, grain: 0.3, shadowScale: 0.3 });
    ctx.restore();
    ctx.save(); ctx.translate(0, breathe * 2.5);
    // shirt yoke: brings the shoulders up around the neck so the collar sits right under the jaw
    sheet(closedSmooth([[-70, -36], [20, -48], [96, -18], [168, 70], [40, 90], [-190, 80], [-140, 4]]), C(o.coat, P.coat), { z: z + 0.02, seed: 21, grain: 0.9, noShadow: true, rim: 0 });
    sheet(closedSmooth([[-56, -62], [14, -68], [26, -36], [-46, -28]]), shade(cc, -0.12), { z: z + 0.09, seed: 36 });
    sheet(closedSmooth([[14, -62], [40, -44], [74, 22], [52, 30], [22, -2], [4, -30]]), cc, { z: z + 0.1, seed: 37 });
    sheet(closedSmooth([[-24, -50], [-54, -16], [-60, 14], [-34, 6], [-12, -22]]), shade(cc, -0.05), { z: z + 0.1, seed: 38 });
    ctx.restore();
  }
  // 4. scarf tail
  if (o.scarf) {
    ctx.save(); ctx.translate(0, breathe * 2.5);
    const tail = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8; tail.push([60 + u * 70 + Math.sin(t * 1.3 + u * 2.4) * 22 * u * flow + flow * 30 * u * u, 80 + u * 360 * bodyK]); }
    sheet(ribbon(tail, (u) => lerp(120, 150, u)), scarfC, { z: z + 0.12, seed: 41 });
    sheet(ribbon(tail.slice(5), (u) => lerp(34, 60, u)), scarfD, { z: z + 0.13, seed: 42, rim: 1 });
    ctx.restore();
  }

  // 5. head group
  ctx.save(); ctx.translate(10, -40); ctx.rotate(-tilt); ctx.translate(-10, 40);
  if (headK !== 1) { ctx.translate(0, -40); ctx.scale(headK, headK); ctx.translate(0, 40); }
  // bun sits behind the head
  if (o.hair === 'bun') sheet(circlePath(-118, -290, 62), hairC, { z: z + 0.03, seed: 64 });
  const face = new Path2D();
  const nx = (v) => 138 + (v - 138) * nose;   // scale the nose out from the brow line
  face.moveTo(-100, -150);
  face.bezierCurveTo(-112, -300, 40, -350, 112, -262);
  face.bezierCurveTo(130, -236, 136, -210, 138, -188);
  face.bezierCurveTo(140, -172, nx(150), -160, nx(156), -148);
  face.bezierCurveTo(nx(159), -141, nx(152), -136, 143, -136);
  face.bezierCurveTo(145, -128, 143, -121, 139, -117);
  face.bezierCurveTo(142, -111, 140, -103, 134, -99);
  if (square) { face.bezierCurveTo(140, -84, 138, -64, 118, -60); face.bezierCurveTo(80, -56, 30, -70, 2, -112); }
  else if (o.child || o.young) { face.bezierCurveTo(136, -84, 124, -70, 100, -68); face.bezierCurveTo(60, -66, 26, -82, 2, -112); }
  else { face.bezierCurveTo(138, -87, 128, -70, 104, -66); face.bezierCurveTo(70, -62, 30, -78, 2, -112); }
  face.closePath();
  sheet(face, skin, { z: z + 0.04, seed: 51, grain: 0.5, tex: 'paper' });
  if (muted < 0.2) { // register the face box (screen space) for the qa tool
    const m = ctx.getTransform(), pts = [[-20, -345], [165, -345], [165, -60], [-20, -60]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    if (box[3] - box[1] > 70) QA.faces.push(box);
  }
  const bl = o.blush ?? 0.9;
  if (bl > 0) { ctx.save(); ctx.clip(face); softSpot(70, -128, 46 + bl * 10, P.blush, clamp(0.55 * bl * (1 - muted), 0, 0.95)); ctx.restore(); }
  // beard: a felt sheet along the jaw and chin
  if (o.beard) {
    sheet(closedSmooth([[4, -150], [30, -112], [70, -84], [112, -78], [136, -98], [146, -84], [132, -56], [96, -42], [44, -52], [6, -84], [-10, -120]]), hairC, { z: z + 0.07, seed: 66, grain: 0.85 });
  }
  // laugh (lab): an open laughing mouth cut into the profile, 0..1
  const lg = o.laugh ?? 0;
  if (lg > 0.02) {
    const o2 = 14 + 18 * lg;
    sheet(closedSmooth([[146, -120], [116, -118], [102, -108], [112, -112 + o2], [138, -110 + o2], [146, -112]]), mix(P.eye, P.blood, 0.35), { z: z + 0.06, seed: 71, rim: 0.4, grain: 0.2, shadowScale: 0.2 });
    sheet(closedSmooth([[116, -117], [144, -119], [145, -112], [118, -111]]), P.cream, { z: z + 0.065, seed: 72, rim: 0, grain: 0.1, shadowScale: 0.1 });
  }
  // mustache: a small two-lobed felt piece under the nose
  if (o.mustache) {
    sheet(closedSmooth([[110, -130], [128, -138], [146, -136], [156, -126], [150, -116], [136, -121], [122, -117], [108, -120]]), hairC, { z: z + 0.07, seed: 65, grain: 0.7, rim: 0.8 });
  }
  // ear
  sheet(closedSmooth([[-2, -172], [14, -176], [22, -158], [18, -136], [2, -130], [-8, -144]]), shade(skin, -0.06), { z: z + 0.06, seed: 52, grain: 0.5, tex: 'paper' });
  // elder: two soft lines at the eye corner
  if (o.elder) for (let k = 0; k < 2; k++) sheet(ribbon([[70, -184 + k * 9], [80, -182 + k * 10], [88, -178 + k * 11]], 2.4), shade(skin, -0.14), { z: z + 0.05, seed: 67 + k, rim: 0, noShadow: true, grain: 0 });
  // eye
  const sad = o.sad ?? 0, ex = 98, ey = -180 + sad * 3, er = o.child ? 1.2 : 1;
  const blink = o.closed ? 1 : clamp(o.blink ?? blinkAt(t, o.phase ?? 0), 0, 1);
  ctx.save();
  if (blink < 0.6) {
    ctx.translate(ex, ey); ctx.scale(er, er * (1 - blink * 1.5) * (1 - sad * 0.25));
    ctx.fillStyle = P.eye; ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,245,0.7)'; ctx.beginPath(); ctx.arc(2.2, -3, 2, 0, TAU); ctx.fill();
  } else {
    const sm = o.smile ?? 0;
    ctx.strokeStyle = P.eye; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(84, ey); ctx.quadraticCurveTo(97, ey + 10 - sm * 4 - sad * 6, 110, ey + 2); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(108, ey + 2); ctx.lineTo(116, ey - 3); ctx.stroke();
  }
  ctx.restore();
  // brow: sad lifts the inner (front) end
  sheet(ribbon([[84, -204 - sad * 2], [98, -209 - sad * 4], [114, -206 - sad * 9]], (u) => (o.browW ?? 5) - u * 2), hairC, { z: z + 0.05, seed: 53, rim: 0, noShadow: true, grain: 0.3 });
  // glasses
  if (o.glasses) {
    const g = new Path2D(); g.arc(ex + 2, -180, 22, 0, TAU); g.arc(ex + 2, -180, 17, 0, TAU, true);
    sheet(g, P.eye, { z: z + 0.11, seed: 68, rim: 0.6, grain: 0.3, shadowScale: 0.4 });
    sheet(ribbon([[ex - 20, -184], [40, -188], [8, -170]], 4), P.eye, { z: z + 0.1, seed: 69, rim: 0, shadowScale: 0.3 });
  }
  // tear: a cream drop that slides down the cheek
  const tear = o.tear ?? 0;
  if (tear > 0) {
    const ty = -168 + clamp(tear) * 70, tx = 112 - clamp(tear) * 6, r = 7;
    const d = new Path2D(); d.moveTo(tx, ty - r * 2.2); d.bezierCurveTo(tx + r * 1.2, ty - r * 0.6, tx + r, ty + r, tx, ty + r); d.bezierCurveTo(tx - r, ty + r, tx - r * 1.2, ty - r * 0.6, tx, ty - r * 2.2);
    sheet(d, mix(P.cream, '#FFFFFF', 0.3), { z: z + 0.12, seed: 70, rim: 0.8, grain: 0.2, shadowScale: 0.3, alpha: tear > 0.95 ? clamp((1.25 - tear) / 0.3) : 1 });
  }
  // sob (2026-11-28): performed tears, a steady stream of drops that runs only while `sob` is on (switched like a tap)
  const sob = clamp(o.sob ?? 0);
  if (sob > 0.02) {
    // big on purpose (hyperbole: melodrama must read at phone size): a wet streak + 5 fat drops running past the jaw
    sheet(ribbon([[106, -168], [104, -120], [100, -70], [96, -20]], (u) => 9 - u * 3), mix(P.cream, '#FFFFFF', 0.2), { z: z + 0.115, seed: 79, rim: 0.4, grain: 0.1, shadowScale: 0.2, alpha: 0.8 * sob });
    for (let i = 0; i < 5; i++) {
      const ph = (t * 1.3 + i / 5) % 1, ty = -165 + ph * 200, tx = 108 - ph * 14 + (i % 2) * 6, r = 14 + (i % 2) * 4;
      const d = new Path2D(); d.moveTo(tx, ty - r * 2.2); d.bezierCurveTo(tx + r * 1.2, ty - r * 0.6, tx + r, ty + r, tx, ty + r); d.bezierCurveTo(tx - r, ty + r, tx - r * 1.2, ty - r * 0.6, tx, ty - r * 2.2);
      sheet(d, mix(P.cream, '#FFFFFF', 0.3), { z: z + 0.12, seed: 73 + i, rim: 0.8, grain: 0.2, shadowScale: 0.3, alpha: sob * clamp((1 - ph) / 0.25) });
    }
  }
  // front hair by style
  const fr =(i, a) => Math.sin(t * 1.2 + i) * a * flow;
  const strand = (pts, w, a) => sheet(ribbon(pts, (u) => w * (1 - u * 0.8)), mix(hairL, hairC, a), { z: z + 0.09, seed: 62 + pts.length, rim: 0, noShadow: true, grain: 0.4 });
  if (o.hair === 'long' || o.hair === 'bob') {
    const end = o.hair === 'long' ? [[-150, 80], [-120, 180 + fr(1, 10)], [-80, 120], [-48, 0]] : [[-160, -40 + fr(1, 6)], [-120, -10 + fr(1, 6)], [-70, -40], [-46, -70]];
    sheet(closedSmooth([[118, -262], [70, -318], [-20, -342], [-115, -300], [-160, -200], [-170, -60], ...end, [-30, -110], [-22, -170], [10, -205], [60, -232], [104, -240 + fr(2, 2)]]), hairC, { z: z + 0.08, seed: 61, grain: 0.75 });
    strand([[60, -300], [-10, -312], [-90, -270], [-130, -180], [-140, o.hair === 'long' ? -60 : -80]], 5, 0.25);
    strand([[20, -270], [-40, -262], [-95, -200], [-112, -110]], 4, 0.4);
    const lift = Math.sin(t * 1.7) * 3 * flow;
    sheet(ribbon([[96, -262], [118, -252 - lift], [130, -232 - lift], [128, -212]], (u) => 16 * (1 - u * 0.8)), hairC, { z: z + 0.1, seed: 69, rim: 0.8, grain: 0.5 });
  } else if (o.hair === 'bun') {
    sheet(closedSmooth([[116, -262], [60, -322], [-30, -344], [-118, -298], [-150, -210], [-140, -140], [-90, -150], [-40, -180], [0, -214], [60, -240]]), hairC, { z: z + 0.08, seed: 61, grain: 0.75 });
    strand([[80, -296], [0, -322], [-80, -296], [-128, -230]], 4, 0.35);
  } else if (o.hair === 'short') {
    sheet(closedSmooth([[118, -258], [74, -322], [-20, -350], [-112, -306], [-138, -220], [-124, -140], [-96, -122], [-60, -150], [-26, -150], [-20, -196], [20, -226], [70, -244]]), hairC, { z: z + 0.08, seed: 61, grain: 0.8 });
    sheet(ribbon([[-14, -196], [-10, -160], [-4, -138]], (u) => 14 - u * 8), hairC, { z: z + 0.08, seed: 63, rim: 0.6 });  // sideburn
    strand([[80, -300], [10, -326], [-70, -302]], 4, 0.35);
  }
  else if (o.hair === 'tufts') tufts(hairC, hairL, t, flow, o.tuft ?? 1, z);
  // beanie for the child: a felt cap with a folded band and a pom-pom
  if (o.beanie) {
    sheet(closedSmooth([[124, -250], [92, -330], [0, -372], [-100, -344], [-150, -262], [-120, -232], [0, -262], [80, -258]]), scarfC, { z: z + 0.11, seed: 71 });
    sheet(closedSmooth([[128, -262], [70, -276], [-40, -270], [-150, -256], [-152, -226], [-40, -238], [70, -242], [126, -232]]), scarfD, { z: z + 0.12, seed: 72 });
    sheet(circlePath(-40, -378, 30), P.cream, { z: z + 0.12, seed: 73 });
  }
  ctx.restore();

  // 6. scarf wraps
  if (o.scarf) {
    ctx.save(); ctx.translate(0, breathe * 2);
    sheet(closedSmooth([[-150, -30], [-60, -78], [40, -84], [120, -70], [158, -40], [140, -8], [40, -14], [-80, -2], [-160, 10]]), scarfD, { z: z + 0.13, seed: 70 });
    sheet(closedSmooth([[-178, 0], [-120, -40], [-20, -48], [92, -36], [172, -10], [198, 34], [176, 78], [92, 96], [-30, 94], [-150, 72], [-198, 34]]), scarfC, { z: z + 0.14, seed: 71 });
    sheet(closedSmooth([[-184, 38], [-60, 56], [80, 56], [186, 40], [176, 78], [92, 98], [-30, 98], [-152, 76]]), scarfD, { z: z + 0.15, seed: 72, rim: 1.2 });
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Layered felt-tuft hair: a rounded base cap, then leaf-shaped tufts around the crown (each with a scored centre
 * crease like a felt strand), swept slightly back, and a small fringe falling forward onto the forehead.
 */
function tufts(hairC, hairL, t, flow, k, z) {
  sheet(closedSmooth([[118, -250], [84, -326], [-10, -356], [-112, -320], [-154, -232], [-150, -150], [-114, -106], [-52, -146], [-24, -198], [26, -232], [84, -248]]), hairC, { z: z + 0.07, seed: 61, grain: 0.8 });
  const cols = [hairC, shade(hairC, 0.1), shade(hairC, -0.08), mix(hairC, hairL, 0.22)];
  // tufts lie on the head like felt shingles: placed on the crown ellipse, pointing backward along it, lifted a little
  const row = (n, r, th0, th1, L, W, lift, seed0) => {
    for (let i = 0; i < n; i++) {
      const th = lerp(th0, th1, i / (n - 1));
      const bx = Math.cos(th) * 104 * r * k, by = -212 + Math.sin(th) * 112 * r * k;
      const sway = Math.sin(t * 1.3 + i * 0.8 + seed0) * 0.04 * flow;
      const dir = th - Math.PI / 2 + lift + (rnd(i * 3.1 + seed0) - 0.5) * 0.25 + sway;
      leafTuft(bx, by, dir, (L + rnd(i * 7.7 + seed0) * 18) * k, (W + rnd(i + seed0) * 6) * k, cols[(i + seed0) % cols.length], z + 0.08, seed0 + i);
    }
  };
  row(11, 1.02, -1.0, -3.7, 74, 34, 0.32, 80);      // outer ring, front-top → back-low
  row(8, 0.72, -1.15, -3.2, 66, 32, 0.28, 100);     // inner layer, overlapping
  // fringe: short tufts falling forward over the forehead
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(t * 1.5 + i) * 0.04 * flow;
    leafTuft((40 + i * 22) * k, -300 * k + i * 14 + (1 - k) * -60, 0.75 + i * 0.25 + sway, (64 - i * 8) * k, (28 - i * 3) * k, cols[(i + 1) % cols.length], z + 0.1, 120 + i);
  }
}
function leafTuft(x, y, ang, L, w, col, z, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(L * 0.25, -w, L * 0.7, -w * 0.7, L, w * 0.15);
  p.bezierCurveTo(L * 0.62, w * 0.62, L * 0.22, w * 0.8, 0, 0);
  sheet(p, col, { z, seed, grain: 0.75, rim: 1.2 });
  ctx.save(); ctx.clip(p);
  ctx.strokeStyle = 'rgba(255,240,230,0.22)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(L * 0.08, -1); ctx.quadraticCurveTo(L * 0.5, -w * 0.12, L * 0.92, w * 0.1); ctx.stroke();
  ctx.restore(); ctx.restore();
}

/** The original heroine (kept for the style example): person() with the girl preset. */
export function girl(x, y, s, t, pose = {}) { person(x, y, s, t, { preset: 'girl', ...pose }); }
