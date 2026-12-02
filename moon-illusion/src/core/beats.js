// The Moon Illusion: twelve staged beats. Each line of the script gets its own image that acts out its meaning.
// One paper disc survives every cut and changes role: moon -> coin -> moon -> twin moons -> lens -> shutter -> eye -> brain core -> chalkboard -> coin -> moon.
// Every beat is a pure function of absolute time t.
import { ctx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, stepped } from './lib.js';
import { L, Le, Wd } from './timing.js';
import { CV, mix, rgba, kf, sheet, RIDGES, ridgeY, tree, roof, landscape, drawSky, drawStars, moonDisc, coinDisc, drawFrame, finish } from './toolkit.js';
import { figure, reach } from './figure.js';

export const M = [540, 820];         // where the disc lives for most of the film
export const Q = [540, 827];         // centre of the brain once the camera has pushed in (B8 onward)
const QH = [374, 827];               // the same point in the un-zoomed head close-up (B7)
const MOON0 = [700, 620];            // the big horizon moon
const HERO = { s: 1.6, x: 322, y: 1380 };   // big enough that the coin sits at true arm's length, clear of the face
const SH_LOCAL = [6, -322];
const ts = (t) => stepped(t, 12);
const ramp = (t, a, b, e = eio) => e(seg(t, a, b));
const rectPath = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
const ringPath = (x, y, ro, ri) => { const p = new Path2D(); p.arc(x, y, ro, 0, TAU); p.moveTo(x + ri, y); p.arc(x, y, ri, 0, TAU); return p; };

// paper caliper jaws closing on a disc
function caliper(cx, cy, r, gap) {
  const x1 = cx - r - gap - 14, x2 = cx + r + gap + 14, y0 = cy - r - 70, leg = r + 70 + r * 0.4;
  const p = new Path2D();
  p.rect(x1, y0, x2 - x1, 16); p.rect(x1, y0, 14, leg); p.rect(x2 - 14, y0, 14, leg);
  sheet(p, CV.lens, 0.6);
}

// layered paper brain, side view. R = half-width. o.k = bevel scale for scaled contexts, o.dim darkens it, o.spark adds firing neurons
function brain(cx, cy, R, t, o = {}) {
  const k = o.k || 1, dim = (o.dim || 0) * 0.7;
  const main = mix(CV.lens, CV.void, dim), back = mix(CV.ridge[1], CV.void, dim), groove = mix(CV.lens, CV.void, 0.5 + dim * 0.4);
  const outline = (ox, oy) => {
    const p = new Path2D(), n = 80;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU, rr = 1 + 0.06 * Math.sin(7 * a + 0.5) + 0.045 * Math.sin(13 * a + 1.3);
      const x = cx + ox + Math.cos(a) * R * rr, y = cy + oy + Math.sin(a) * R * 0.74 * rr;
      i ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    p.closePath();
    return p;
  };
  // cerebellum + stem behind
  const cb = new Path2D(); cb.ellipse(cx - R * 0.42, cy + R * 0.58, R * 0.3, R * 0.2, 0.2, 0, TAU);
  sheet(cb, back, 0.3, 'nonzero', 0.12, k);
  sheet(rectPath(cx - R * 0.12, cy + R * 0.5, R * 0.16, R * 0.5), back, 0.3, 'nonzero', 0.12, k);
  sheet(outline(R * 0.04, R * 0.05), back, 0.3, 'nonzero', 0.12, k);
  const body = outline(0, 0);
  sheet(body, main, 0.45, 'nonzero', 0.22, k);
  ctx.save(); ctx.clip(body);
  ctx.strokeStyle = groove; ctx.lineWidth = R * 0.035; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.74);
  for (const [rho, a0, a1] of [[0.78, 3.4, 5.2], [0.58, 3.7, 5.9], [0.38, 0.2, 2.4], [0.62, 0.4, 2.0], [0.82, 5.5, 7.2], [0.28, 3.2, 4.8]]) {
    ctx.beginPath(); ctx.arc(0, 0, R * rho, a0, a1); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(cx - R * 0.1, cy + R * 0.55); ctx.bezierCurveTo(cx + R * 0.1, cy + R * 0.25, cx + R * 0.35, cy + R * 0.2, cx + R * 0.7, cy + R * 0.3); ctx.stroke();   // sylvian fissure
  if (o.spark) {
    const q = stepped(t, 12);
    for (let i = 0; i < 14; i++) {
      const a = rnd(i * 3.3) * TAU, d = (0.25 + rnd(i * 5.1) * 0.6) * R;
      const on = rnd(i + Math.floor(q * 2.5)) > 0.5;
      ctx.fillStyle = rgba(CV.pale, on ? 0.9 : 0.25);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.74, R * 0.02, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

// stepped paper-cloud band: union of circles over a flat base
function cloud(y, off, col, z) {
  const p = new Path2D();
  for (let i = -1; i < 9; i++) {
    const cx = i * 150 + off, r = 62 + rnd(i * 3.1 + y) * 26;
    p.moveTo(cx + r, y); p.arc(cx, y, r, 0, TAU);
  }
  p.rect(-300, y, W + 600, 110);
  sheet(p, col, z);
}

export function makeWorld() {
  const l = (i) => L(i), le = (i) => Le(i), w = (word, line, wh = 's') => Wd(word, line, wh);
  const cn1 = w('coin', 1), cn11 = w('coin', 11);
  const tI = w('photograph', 6) - 0.12;      // shutter closes here
  const trees8 = w('trees', 8), roofs8 = w('rooftops', 8), cmp8 = w('compare', 8);
  const ag11 = w('again', 11);
  const heroReach = (q, tx, ty, lean) => reach(HERO.x, HERO.y, HERO.s, lean, tx, ty, 1, -1);

  // ---------- B0 "Tonight, the moon looks enormous." awe ----------
  const b0 = (t) => {
    const rise = ramp(t, 0, le(0) + 0.2), q = ts(t);
    drawSky(0); drawStars(t, 0.3);
    moonDisc(MOON0[0], lerp(700, MOON0[1], rise), lerp(280, 300, rise), CV.peach);
    landscape(t, 0);
    const x = 210, y = ridgeY(RIDGES.near, x) + 8;
    figure(x, y, 0.5, { head: -0.4 - 0.15 * rise + 0.025 * Math.sin(q * 2.2), eye: 1.3, brow: -0.9, aA: -0.75, aB: 0.1, bA: -0.3, bB: 0.2, lean: -0.08, t });
  };

  // ---------- B1 "But hold a coin at arm's length," testing ----------
  const b1 = (t) => {
    const q = ts(t);
    drawSky(0); drawStars(t, 0.3);
    moonDisc(MOON0[0], MOON0[1], 300, CV.peach);
    landscape(t, 0);
    const lean = -0.05;
    const tx = kf(q, [[l(1), HERO.x + 120], [cn1 + 0.5, M[0]]]), ty = kf(q, [[l(1), HERO.y - 250], [cn1 + 0.5, M[1]]]);
    const { aA, aB } = heroReach(q, tx, ty, lean);
    const tl = w('length', 1);
    const f = figure(HERO.x, HERO.y, HERO.s, { lean, head: -0.2, eye: kf(q, [[l(1), 1], [tl, 0.18]]), brow: kf(q, [[l(1), 0], [tl, 0.9]]), aA, aB, bA: 0.5, bB: 0.3, t });
    coinDisc(f.hand[0], f.hand[1] - 4, 88);
  };

  // ---------- B2 "and it covers it completely." the moon shrinks to the coin, surprise ----------
  const b2 = (t) => {
    const q = ts(t), tsn = w('completely', 2, 'e') - 0.15;
    const u = ramp(t, w('covers', 2) - 0.35, tsn);
    drawSky(0); drawStars(t, 0.3);
    moonDisc(lerp(MOON0[0], M[0], u), lerp(MOON0[1], M[1], u), lerp(300, 80, u), CV.peach, { glow: 0.22 * (1 - u) });
    landscape(t, 0);
    const lean = -0.05, snap = ramp(t, tsn, tsn + 0.18, eo);
    const { aA, aB } = heroReach(q, M[0], M[1], lean);
    const f = figure(HERO.x, HERO.y, HERO.s, { lean, head: lerp(-0.2, -0.6, snap), eye: lerp(0.18, 1.5, snap), brow: lerp(0.9, -1, snap), aA, aB, bA: 0.5, bB: 0.3, t });
    coinDisc(f.hand[0], f.hand[1] - 4, 88);
    if (t > tsn) {   // paper spark burst around the head, pops at 12 fps
      const pop = eob(seg(ts(t), tsn, tsn + 0.3)), fade = 1 - seg(t, tsn + 0.5, tsn + 0.9);
      ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = CV.peach;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * 0.95 + i * (Math.PI * 1.1 / 8), r0 = 68, r1 = r0 + (34 + 20 * (i % 2)) * pop;
        ctx.beginPath(); ctx.moveTo(f.head[0] + Math.cos(a - 0.07) * r0, f.head[1] + Math.sin(a - 0.07) * r0);
        ctx.lineTo(f.head[0] + Math.cos(a) * r1, f.head[1] + Math.sin(a) * r1);
        ctx.lineTo(f.head[0] + Math.cos(a + 0.07) * r0, f.head[1] + Math.sin(a + 0.07) * r0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  };

  // ---------- B3 "Hours later, it climbs high, and shrinks." time passes: dotted arc, ghost moons ----------
  const arc = (v) => [lerp(M[0], 790, v), M[1] - 470 * Math.sin(v * Math.PI / 2)];
  const b3 = (t) => {
    const u = ramp(t, l(3) + 0.3, le(3) - 0.2), q = ts(t);
    drawSky(0.12 + 0.35 * u); drawStars(t, 0.3 + 0.6 * u);
    ctx.fillStyle = rgba(CV.pale, 0.55);
    for (let i = 1; i <= 24; i++) { const v = i / 24; if (v > u) break; const [px, py] = arc(v); ctx.beginPath(); ctx.arc(px, py, 5, 0, TAU); ctx.fill(); }
    for (const v of [0.28, 0.55, 0.8]) if (u > v) { const [gx, gy] = arc(v); ctx.save(); ctx.globalAlpha = 0.3; moonDisc(gx, gy, 80, mix(CV.peach, CV.pale, v), { glow: 0 }); ctx.restore(); }
    const [mx, my] = arc(u);
    moonDisc(mx, my, 80, mix(CV.peach, CV.pale, u));
    landscape(t, -190);
    const x = 170, y = ridgeY(RIDGES.near, x) - 190 + 8;
    figure(x, y, 0.5, { head: -0.25 - 0.5 * u + 0.02 * Math.sin(q * 1.7), eye: 1.1, brow: -0.2, aA: 0.9, aB: 0.35, bA: 0.7, bB: 0.3, lean: -0.05 * u, t });
  };

  // ---------- B4 "Same moon. Same size." twin discs slide together, caliper closes. REST ----------
  const b4 = (t) => {
    const a = l(4), end = w('size', 4) + 0.15;
    const mv = ramp(t, a + 0.55, end);
    drawSky(0.5); drawStars(t, 0.9);
    landscape(t, 260, false);
    const A = [lerp(780, M[0], mv), lerp(360, M[1], mv)], B = [lerp(300, M[0], mv), lerp(1000, M[1], mv)];
    const bin = eob(seg(t, a, a + 0.45));
    if (bin > 0.02) moonDisc(B[0], B[1], 80 * bin, CV.peach);
    moonDisc(A[0], A[1], 80, CV.pale);
    caliper(A[0], A[1], 80, lerp(46, 0, ramp(t, a + 0.15, a + 0.7)));
    if (t > end) {   // the "match" pulse
      const p = seg(t, end, end + 0.55);
      ctx.save(); ctx.globalAlpha = 1 - p; ctx.fillStyle = CV.peach; ctx.fill(ringPath(M[0], M[1], 96 + 40 * eo(p), 90 + 40 * eo(p)), 'evenodd'); ctx.restore();
    }
  };

  // ---------- B5 "People blame the atmosphere, as if it were a lens." crowd points, a lens slides over the moon ----------
  const drawLens = (lx, ly) => {
    const h = new Path2D(); h.moveTo(lx + 82, ly + 70); h.lineTo(lx + 104, ly + 92); h.lineTo(lx + 230, ly + 214); h.lineTo(lx + 196, ly + 232); h.closePath();
    sheet(h, CV.lens, 0.8);
    ctx.save();
    const glass = new Path2D(); glass.arc(lx, ly, 118, 0, TAU); ctx.clip(glass);
    ctx.fillStyle = mix(CV.sky[1], CV.void, 0.15); ctx.fillRect(lx - 130, ly - 130, 260, 260);
    const gx = lx + (M[0] - lx) * 1.2, gy = ly + (M[1] - ly) * 1.2;
    moonDisc(gx, gy, 96, CV.pale, { glow: 0 });
    ctx.restore();
    sheet(ringPath(lx, ly, 136, 118), CV.lens, 0.8, 'evenodd', 0.22);
  };
  const b5 = (t, lensT = t, droop = 0) => {
    const q = ts(t);
    drawSky(0.15); drawStars(t, 0.35);
    moonDisc(M[0], M[1], 80, CV.pale);
    cloud(1010, (t * 7) % 150, mix(CV.sky[2], CV.pale, 0.42), 0.2);
    cloud(1110, -((t * 5) % 150), mix(CV.sky[2], CV.pale, 0.22), 0.3);
    landscape(t, 0);
    [250, 330, 410, 670, 750, 830].forEach((cx, i) => {   // the crowd, blaming the air
      const flip = cx > 540 ? -1 : 1, s = 0.55, y = ridgeY(RIDGES.fg, cx) + 8;
      const lx = (M[0] - cx) / (s * flip), ly = (M[1] - y) / s;
      const aA = Math.atan2(ly - SH_LOCAL[1], lx - SH_LOCAL[0]) + 0.18 * Math.sin(q * 4 + i * 1.7) * (1 - droop);
      figure(cx, y, s, { head: lerp(-0.35, 0.3, droop) + 0.05 * Math.sin(q * 3 + i), eye: 1, brow: 0.6, aA, aB: 0, bA: 0.8, bB: 0.2, t }, { flip: flip < 0 });
    });
    const lx = kf(lensT, [[l(5) + 0.1, -300], [w('lens', 5, 'e'), M[0]]]);
    if (lx > -250) drawLens(lx, M[1]);
  };

  // ---------- B6 "It isn't. Photograph both, and they match." strike, shutter, two photos ----------
  const strike = (t) => {
    for (const [sign, t0] of [[1, l(6) + 0.05], [-1, l(6) + 0.25]]) {
      const pr = eob(seg(ts(t), t0, t0 + 0.3));
      if (pr <= 0) continue;
      ctx.save(); ctx.translate(M[0], M[1]); ctx.rotate(sign * Math.PI / 4); ctx.scale(pr, 1);
      sheet(rectPath(-210, -19, 420, 38), CV.peach, 0.9);
      ctx.restore();
    }
  };
  const photo = (cx, cy, rot, low) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    sheet(rectPath(-170, -235, 340, 470), '#E3E8F8', 0.8);
    ctx.save(); ctx.clip(rectPath(-150, -215, 300, 340));
    const g = ctx.createLinearGradient(0, -215, 0, 125);
    g.addColorStop(0, mix(CV.sky[0], CV.void, low ? 0 : 0.5)); g.addColorStop(1, mix(CV.sky[2], CV.void, low ? 0 : 0.5));
    ctx.fillStyle = g; ctx.fillRect(-150, -215, 300, 340);
    if (!low) { ctx.fillStyle = rgba(CV.pale, 0.8); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-140 + rnd(i * 3.3) * 280, -205 + rnd(i * 5.1) * 200, 3.5, 0, TAU); ctx.fill(); } }
    moonDisc(0, low ? -10 : -40, 80, low ? CV.peach : CV.pale, { glow: 0.1 });
    if (low) { const p = new Path2D(); p.moveTo(-150, 125); p.lineTo(-150, 60); p.lineTo(-90, 40); p.lineTo(-40, 70); p.lineTo(20, 30); p.lineTo(80, 62); p.lineTo(150, 40); p.lineTo(150, 125); p.closePath(); sheet(p, CV.ridge[1], 0.3); }
    ctx.restore();
    ctx.restore();
  };
  const photos = (t) => {
    ctx.fillStyle = mix(CV.ridge[2], CV.void, 0.3); ctx.fillRect(-20, -20, W + 40, H + 40);
    const tl = tI + 0.5, p = eob(seg(t, tl, tl + 0.6));
    const sc = lerp(0.15, 1, p);
    for (const [fx, fy, rot, low] of [[300, 790, -0.05, true], [780, 790, 0.05, false]]) {
      const cx = lerp(M[0], fx, p), cy = lerp(M[1], fy, p);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy); photo(cx, cy, rot * p, low); ctx.restore();
    }
    const eq = eob(seg(ts(t), w('match', 6), w('match', 6) + 0.3));
    if (eq > 0) { ctx.save(); ctx.translate(M[0], 790); ctx.scale(eq, eq); sheet(rectPath(-36, -24, 72, 14), CV.peach, 0.7); sheet(rectPath(-36, 8, 72, 14), CV.peach, 0.7); ctx.restore(); }
  };
  const b6 = (t) => {
    const closeEnd = tI + 0.35, openStart = tI + 0.4, openEnd = tI + 0.9;
    if (t < tI + 0.37) { b5(t, l(6), ramp(t, l(6) + 0.3, l(6) + 0.6)); strike(t); } else photos(t);
    if (t >= tI && t < openEnd) {   // octagonal shutter iris centred on the disc
      const R = t < closeEnd ? lerp(1500, 0, eio((t - tI) / 0.35)) : t < openStart ? 0 : lerp(0, 1500, eio((t - openStart) / 0.5));
      const m = new Path2D(); m.rect(-100, -100, W + 200, H + 200);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + R * 0.0015, x = M[0] + Math.cos(a) * R, y = M[1] + Math.sin(a) * R; i ? m.lineTo(x, y) : m.moveTo(x, y); }
      m.closePath();
      sheet(m, CV.void, 0.9, 'evenodd', 0.12);
    }
  };

  // ---------- B7 "The real trick happens in your head." close-up, the disc is the eye, the skull opens on a paper brain ----------
  const HEAD_S = 7.2, HEAD_X = 374.4, HEAD_Y = 3678;   // puts the eye on the disc's anchor M
  const b7 = (t) => {
    const tp = w('head', 7) - 0.15, q = ts(t);
    const think = ramp(t, l(7), tp), peel = ramp(t, tp, tp + 0.8, eob), orbU = ramp(t, tp + 0.25, tp + 1.05);
    drawSky(0.55); drawStars(t, 0.9);
    figure(HEAD_X, HEAD_Y, HEAD_S, { head: 0.06 * think + 0.01 * Math.sin(q * 2), eye: 0.9, brow: 0.2 + 0.8 * think, aA: 1.3, aB: 0.2, bA: 1.2, bB: 0.2, t },
      { noEye: true, peel: { u: peel, inner: (cx, cy) => brain(cx, cy, 19, t, { k: 1 / HEAD_S, spark: peel > 0.6 }) } });
    // the disc: an eye (sclera + moon iris + pupil) that slides back into the head and becomes the brain's core
    const ex = lerp(M[0], QH[0], orbU), ey = lerp(M[1], QH[1], orbU), fadeEye = 1 - clamp(orbU * 2.2);
    if (fadeEye > 0.02) {
      ctx.save(); ctx.globalAlpha = fadeEye;
      const sc = new Path2D(); sc.arc(ex, ey, 80, 0, TAU); sheet(sc, CV.pale, 0.5, 'nonzero', 0.2);
      ctx.restore();
    }
    moonDisc(ex, ey, lerp(46, 31, orbU), CV.peach, { glow: 0.3, craters: false });   // 31 x 2.6 zoom = the 80 px orb of B8
    if (fadeEye > 0.02) { ctx.save(); ctx.globalAlpha = fadeEye; ctx.fillStyle = CV.void; ctx.beginPath(); ctx.arc(ex + 6, ey, 18, 0, TAU); ctx.fill(); ctx.restore(); }
  };

  // ---------- B8 "Near the horizon, you compare it to trees and rooftops." inside the head: the brain measures the moon ----------
  const interior = mix(CV.void, CV.ridge[2], 0.15);
  const rulerAndStuff = (t, dyFn) => {
    const a = l(8), rIn = eob(seg(t, a + 0.05, a + 0.6)), ry = 1250;
    const tp = eob(seg(t, trees8, trees8 + 0.35)), rp = eob(seg(t, roofs8, roofs8 + 0.35));
    const ruler = (dy) => {
      ctx.save(); ctx.translate(0, dy);
      sheet(rectPath(60, ry, 960, 34), mix(CV.pale, CV.void, 0.3), 0.5);
      ctx.fillStyle = mix(CV.pale, CV.void, 0.62);
      for (let i = 0; i < 33; i++) ctx.fillRect(76 + i * 28, ry, 4, i % 5 === 0 ? 20 : 11);
      ctx.restore();
    };
    ruler(dyFn(0) + (1 - rIn) * 260);
    let n = 1;
    if (tp > 0) for (const [x, h] of [[130, 56], [185, 44], [815, 60], [870, 46], [930, 52]]) sheet(tree(x, ry + dyFn(n++) + (1 - rIn) * 260, h * tp), CV.ridge[1], 0.4);
    if (rp > 0) for (const [x, ww, h] of [[250, 40, 34], [330, 34, 30], [760, 44, 38]]) sheet(roof(x, ry + dyFn(n++) + (1 - rIn) * 260, ww * rp, h * rp), CV.ridge[1], 0.4);
  };
  const b8 = (t) => {
    ctx.fillStyle = interior; ctx.fillRect(-20, -20, W + 40, H + 40);
    brain(Q[0], Q[1], 356, t, { spark: true });   // 356 = 19 x 7.2 (head scale) x 2.6 (camera push in B7)
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(Q[0], Q[1], 20, Q[0], Q[1], 330); g.addColorStop(0, rgba(CV.peach, 0.32)); g.addColorStop(1, rgba(CV.peach, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(Q[0], Q[1], 330, 0, TAU); ctx.fill(); ctx.restore();
    rulerAndStuff(t, () => 0);
    const u = eob(seg(t, cmp8, cmp8 + 0.5), 1);
    if (u > 0) for (const sx of [Q[0] - 86, Q[0] + 74]) sheet(rectPath(sx, Q[1] + 60, 12, (1250 - Q[1] - 60) * u), CV.peach, 0.5);
    moonDisc(Q[0], Q[1], 80, CV.peach, { glow: 0.3 });
  };

  // ---------- B9 "High in an empty sky, there's nothing to compare." the measuring tape falls away; confusion. REST ----------
  const b9 = (t) => {
    const a = l(9), q = ts(t);
    const bgU = ramp(t, a + 1.0, a + 2.2), sink = ramp(t, a + 1.0, a + 2.2), dim = ramp(t, a + 0.3, a + 1.2);
    ctx.fillStyle = interior; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (bgU > 0.01) { ctx.save(); ctx.globalAlpha = bgU; drawSky(0.55); ctx.restore(); drawStars(t, 0.9 * bgU); }
    if (sink < 1) brain(Q[0], Q[1] + 1000 * sink, 356, t, { dim });
    const fall = (n) => 1700 * Math.pow(clamp((q - (a + 0.1 + 0.11 * n)) / 0.8), 2);
    rulerAndStuff(t, fall);
    const col = mix(CV.peach, CV.pale, ramp(t, a + 0.2, a + 2.2));
    const shake = t > a + 2.2 ? Math.sin(q * 9) * 3 : 0;
    moonDisc(Q[0] + shake, Q[1], 80, col, { glow: 0.28 });
    const hunt = eob(seg(t, a + 2.0, a + 2.5));
    if (hunt > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, hunt); caliper(Q[0], Q[1], 80, 70 + 60 * Math.abs(Math.sin(q * 4.2))); ctx.restore(); }
  };

  // ---------- B10 "Scientists still argue over the exact reason." the disc becomes a chalkboard, three arguing figures ----------
  const b10 = (t) => {
    const a = l(10), q = ts(t), grow = ramp(t, a, a + 0.5);
    drawSky(0.55); drawStars(t, 0.9);
    const cx = lerp(Q[0], 540, grow), cy = lerp(Q[1], 780, grow), r = lerp(80, 250, grow);
    sheet(ringPath(cx, cy, r + 16, r), CV.ridge[0], 0.5, 'evenodd', 0.25);
    const bd = new Path2D(); bd.arc(cx, cy, r, 0, TAU);
    sheet(bd, mix(mix(CV.peach, CV.pale, 0.6), CV.ridge[2], ramp(t, a, a + 0.5)), 0.4, 'nonzero', 0.2);
    const cp = eob(seg(t, a + 0.5, a + 0.9));
    if (cp > 0) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(cp, cp);
      ctx.fillStyle = rgba(CV.pale, 0.9);
      ctx.fill(ringPath(-120, 10, 44, 36), 'evenodd'); ctx.fill(ringPath(120, 10, 64, 56), 'evenodd');
      ctx.fillRect(-164, 90, 88, 9); ctx.fillRect(56, 90, 128, 9);   // two measuring bars: are they the same width?
      ctx.font = "700 150px 'Fraunces', serif"; ctx.textAlign = 'center'; ctx.fillStyle = rgba(CV.peach, 0.95);
      ctx.fillText('?', 0, 60);
      ctx.restore();
    }
    const who = [[150, 1340, 0.62, false, 'cone', false, 0], [930, 1340, 0.62, true, 'cap', true, 2.1], [540, 1400, 0.5, false, null, false, 4.2]];
    who.forEach(([x, y, s, flip, hat, gl, ph], i) => {
      const sw = Math.sin(q * 7 + ph);
      const { aA: ra } = { aA: -0.9 + 0.8 * sw };
      figure(x, y, s, { head: 0.12 * Math.sin(q * 5 + ph) - 0.1, eye: 1, brow: 0.9, aA: ra, aB: 0.3 * Math.sin(q * 6 + ph), bA: -0.5 + 0.7 * Math.sin(q * 5.3 + ph * 1.3), bB: 0.3, lean: 0.08 * sw, t }, { flip, hat, glasses: gl });
      const bob = Math.sin(q * 6 + ph) * 8;
      ctx.save(); ctx.font = "700 92px 'Fraunces', serif"; ctx.textAlign = 'center'; ctx.fillStyle = CV.peach;
      ctx.fillText('?', x + (flip ? -30 : 30), y - 430 * s - 30 + bob); ctx.restore();
    });
  };

  // ---------- B11 "Next time it rises, hold up that coin, and look again." back to the coin, the illusion returns ----------
  const b11 = (t) => {
    const a = l(11), q = ts(t), u = ramp(t, ag11 - 0.05, ag11 + 0.9);
    drawSky(0); drawStars(t, 0.3);
    moonDisc(lerp(M[0], MOON0[0], u), lerp(M[1], MOON0[1], u), lerp(80, 300, u), CV.peach, { glow: 0.22 * u });
    landscape(t, 0);
    const lean = -0.05, { aA, aB } = heroReach(q, M[0], M[1], lean);
    const f = figure(HERO.x, HERO.y, HERO.s, { lean, head: -0.2 - 0.12 * u, eye: lerp(0.5, 0.18, ramp(t, cn11 - 0.2, cn11 + 0.3)), brow: lerp(0.3, 0.9, ramp(t, cn11 - 0.2, cn11 + 0.3)), aA, aB, bA: 0.5, bB: 0.3, t });
    const s = ramp(t, a, a + 0.5);   // chalkboard disc shrinks into the coin
    coinDisc(lerp(540, f.hand[0], s), lerp(780, f.hand[1] - 4, s), lerp(250, 88, s), 1 - s);
  };

  const B = [[0, b0], [l(1), b1], [l(2), b2], [l(3), b3], [l(4), b4], [l(5), b5], [l(6), b6], [l(7), b7], [l(8), b8], [l(9), b9], [l(10), b10], [l(11), b11]];
  function world(t) {
    let i = B.length - 1;
    while (i > 0 && B[i][0] > t) i--;
    B[i][1](t);
    drawFrame();
    finish();
  }
  return { world, tI };
}
