// D3 parts: the four SORT types as paper objects that stand on a table (front view, camera a little above).
//   lantern(x, base, s, t, o)  the strong one: a carriage lantern; o.light 0..1 (0 = flame low, panes grey), o.cupped (a hand round it is drawn by the plate)
//   envelope(x, base, s, t, o) the 2 AM paragraph: a fat envelope on its edge; o.open 0..1 (the flap lifts, pages rise), o.pages 0..5
//   sponge(x, base, s, t, o)   soaks up the room: a soft honey block with other people's colours soaked in; o.soak 0..1, o.wring 0..1
//   curtain(x, base, s, t, o)  closes to rest: a little two-panel curtain on a rail; o.close 0..1, warm light glows behind it
// (x, base) = centre of the object's foot on the table. s 1 = the table-row size. None of them is red, none has a face.
import { ctx, TAU, clamp, lerp, rnd } from '/engine/core/lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath } from '/engine/core/paper.js';

export const GOLD = '#FFD58A', WARM = '#FFB866', WAX = '#C9963A';
/** A cut polygon with softly rounded corners (paper cut with scissors: straight edges, eased corners). */
export function cutPoly(pts, r = 8) {
  const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]); p.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], m = mid(a, b); p.arcTo(a[0], a[1], m[0], m[1], r); }
  p.closePath(); return p;
}
const ring = (x, y, R, r) => { const p = new Path2D(); p.arc(x, y, R, 0, TAU); p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU, true); return p; };
/** A soft contact shadow under an object (felt darkened, not a black shape). */
export function contact(x, y, w, a = 0.35) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.18); softSpot(0, 0, w, shade(P.wallDeep, -0.45), a); ctx.restore();
}

// ─────────────── LANTERN ───────────────
export function lantern(x, base, s, t, o = {}) {
  const light = o.light ?? 1, frame = o.frame || shade(P.coat, 0.02), frameHi = shade(frame, 0.14);
  const fl = 1 + Math.sin(t * 9.1) * 0.05 * light + Math.sin(t * 5.3) * 0.04;
  const H0 = 300 * s, w = 96 * s, gy = base - 44 * s, gTop = gy - H0;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  softSpot(x, gy - H0 * 0.45, 560 * s * (0.4 + 0.6 * light), WARM, 0.16 * light);
  softSpot(x, gy - H0 * 0.45, 260 * s * (0.4 + 0.6 * light), GOLD, 0.16 * light);
  ctx.restore();
  contact(x, base, 170 * s);
  // the panes: warm paper lit from inside (grey-blue when the flame is low)
  const pane = mix(mix(P.wallDeep, P.cream, 0.35), mix(P.cream, GOLD, 0.62), light);
  const glass = cutPoly([[x - w, gy], [x - w, gTop], [x + w, gTop], [x + w, gy]], 6);
  sheet(glass, pane, { z: 0.5, seed: 1101, tex: 'paper', grain: 0.5 });
  ctx.save(); ctx.clip(glass); ctx.globalCompositeOperation = 'lighter';
  softSpot(x, gy - 110 * s, 170 * s, WARM, 0.5 * light); ctx.restore();
  // the flame: a felt teardrop with a pale core, breathing
  const fh = lerp(34, 92, light) * s * fl, fw = lerp(16, 34, light) * s, fy = gy - 70 * s, sway = Math.sin(t * 2.3) * 4 * s;
  const drop = (k, c, sd) => sheet(closedSmooth([[x - fw * k, fy], [x - fw * 0.8 * k, fy - fh * 0.42 * k], [x + sway * k, fy - fh * k], [x + fw * 0.8 * k, fy - fh * 0.42 * k], [x + fw * k, fy], [x, fy + fw * 0.6 * k]]), c, { z: 0.52 + sd * 0.002, seed: 1102 + sd, rim: 0.5, grain: 0.3, shadowScale: 0.3 });
  drop(1, '#EE9A48', 0); drop(0.72, GOLD, 1); drop(0.4, '#FFF8E6', 2);
  // wick holder: a small dark cup
  sheet(cutPoly([[x - 26 * s, fy + 6 * s], [x + 26 * s, fy + 6 * s], [x + 20 * s, fy + 34 * s], [x - 20 * s, fy + 34 * s]]), frame, { z: 0.53, seed: 1104, rim: 0.8 });
  // the frame: corner posts, a middle post, the foot, the roof, the handle ring
  for (const [px, pw] of [[-w, 16], [w, 16]]) sheet(cutPoly([[x + px - pw * s / 2, gy + 4], [x + px + pw * s / 2, gy + 4], [x + px + pw * s / 2, gTop - 4], [x + px - pw * s / 2, gTop - 4]]), frame, { z: 0.56, seed: 1110 + px, rim: 0.8 });
  sheet(cutPoly([[x - w * 1.25, base], [x + w * 1.25, base], [x + w * 1.12, gy - 6 * s], [x - w * 1.12, gy - 6 * s]]), frame, { z: 0.57, seed: 1120 });
  sheet(cutPoly([[x - w * 1.08, gy + 4 * s], [x + w * 1.08, gy + 4 * s], [x + w * 1.08, gy - 14 * s], [x - w * 1.08, gy - 14 * s]]), frameHi, { z: 0.58, seed: 1121, rim: 0.6 });
  sheet(cutPoly([[x - w * 1.28, gTop + 6 * s], [x + w * 1.28, gTop + 6 * s], [x + w * 0.5, gTop - 62 * s], [x - w * 0.5, gTop - 62 * s]]), frame, { z: 0.58, seed: 1122 });
  sheet(cutPoly([[x - w * 0.55, gTop - 56 * s], [x + w * 0.55, gTop - 56 * s], [x + w * 0.3, gTop - 84 * s], [x - w * 0.3, gTop - 84 * s]]), frameHi, { z: 0.59, seed: 1123, rim: 0.6 });
  sheet(ring(x, gTop - 136 * s, 58 * s, 40 * s), frame, { z: 0.57, seed: 1124, rim: 0.8 });
  sheet(circlePath(x, gTop - 84 * s, 13 * s), frameHi, { z: 0.6, seed: 1125, rim: 0.6 });
  return { top: gTop - 194 * s, flame: [x, fy - fh * 0.5], glassTop: gTop, glassBottom: gy, w };
}

// ─────────────── ENVELOPE ───────────────
/** The wax seal colour: a palette neutral (taupe felt), never near the brand red. */
export const sealColor = () => mix(P.earth, P.coatLight, 0.45);
export function envelope(x, base, s, t, o = {}) {
  const open = clamp(o.open ?? 0), pages = o.pages ?? 3, bulge = (o.bulge ?? 0.6) * 22 * s, lean = o.lean ?? -0.07;
  const paper = o.color || mix(P.cream, P.earth, 0.28), hw = 150 * s, h = 210 * s, seal = o.seal || sealColor();
  contact(x, base, 170 * s);
  ctx.save(); ctx.translate(x, base); ctx.rotate(lean);
  const top = -h;
  // the flap: hinged at the top edge. Default: it only tips up toward us (stays in front, always visible, its tip and
  // seal lifting while the pages push up behind it). o.flapBack: it swings right up and over (the hero's full open).
  const sy = o.flapBack ? lerp(1, -0.75, open) : lerp(1, 0.34, open), fd = h * 0.62;
  const flapDraw = () => {
  ctx.save(); ctx.translate(0, top); ctx.scale(1, sy);
  sheet(cutPoly([[-hw - 2, 0], [hw + 2, 0], [0, fd]], 14 * s), sy > 0 ? shade(paper, 0.05) : shade(paper, -0.1), { z: 0.6, seed: 1232, tex: 'paper', grain: 0.6, rim: 1.2 });
  ctx.restore();
  };
  if (sy <= 0) flapDraw();
  // pages rising out of the open mouth (behind the front of the envelope)
  const rise = open * (o.rise ?? 170) * s;
  for (let i = 0; i < pages; i++) {
    const px = (i - (pages - 1) / 2) * 34 * s, rot = (i - (pages - 1) / 2) * 0.06 + Math.sin(t * 0.9 + i) * 0.01 * open, py = top - rise * (0.65 + 0.35 * rnd(i * 3.3)) + 40 * s;
    ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    sheet(cutPoly([[-118 * s, 0], [118 * s, 0], [118 * s, 200 * s], [-118 * s, 200 * s]], 4), shade(P.cream, 0.04 - i * 0.02), { z: 0.5 + i * 0.002, seed: 1200 + i, tex: 'paper', grain: 0.5, rim: 1 });
    // the handwriting: short felt dashes, rows of it (it reads as "a lot of words" at phone size)
    for (let r = 0; r < 6; r++) {
      let lx = -96 * s; const ly = 26 * s + r * 26 * s;
      while (lx < 86 * s) { const lw = (20 + rnd(i * 31 + r * 7 + lx) * 40) * s; if (lx + lw > 96 * s) break;
        sheet(ribbon([[lx, ly], [lx + lw, ly + (rnd(lx + r) - 0.5) * 3]], 8 * s), mix(P.text, P.cream, 0.5), { z: 0.505, seed: 1210 + r, rim: 0, grain: 0.3, noShadow: true }); lx += lw + 10 * s; }
    }
    ctx.restore();
  }
  // the back of the envelope, bowed out by everything inside
  const body = cutPoly([[-hw, 0], [-hw - bulge * 0.4, -h * 0.5], [-hw, top], [0, top - bulge * 0.3], [hw, top], [hw + bulge * 0.4, -h * 0.5], [hw, 0], [0, bulge * 0.3]], 12 * s);
  sheet(body, paper, { z: 0.56, seed: 1230, tex: 'paper', grain: 0.6 });
  // the side and bottom folds (a value step apart, the way an envelope's back reads)
  sheet(cutPoly([[-hw + 6, -4], [0, -h * 0.46 + bulge * 0.2], [hw - 6, -4]], 10 * s), shade(paper, -0.06), { z: 0.57, seed: 1231, tex: 'paper', grain: 0.6, rim: 1.2 });
  if (sy > 0) flapDraw();
  // the seal: a taupe wax disc at the flap's tip (rides the flap as it tips up)
  const sealY = top + fd * sy - 4 * s;
  if (sy > 0.2) {
    const sp = new Path2D(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU, r = (i % 2 ? 30 : 34) * s; i ? sp.lineTo(Math.cos(a) * r, sealY + Math.sin(a) * r) : sp.moveTo(Math.cos(a) * r, sealY + Math.sin(a) * r); }
    sp.closePath();
    sheet(sp, seal, { z: 0.63, seed: 1240, rim: 1, grain: 0.5, alpha: 1 });
    sheet(circlePath(0, sealY, 18 * s), shade(seal, 0.16), { z: 0.64, seed: 1241, rim: 0.8, grain: 0.4, shadowScale: 0.3 });
  }
  ctx.restore();
  return { top: base - h - rise, w: hw, h, sealY: base + sealY };
}

// ─────────────── SPONGE ───────────────
export function sponge(x, base, s, t, o = {}) {
  const soak = clamp(o.soak ?? 0.6), wring = clamp(o.wring ?? 0), sq = 1 + Math.sin(t * 0.9) * 0.025 - wring * 0.14;
  const col = o.color || mix('#E6C474', P.cream, 0.3), scrub = o.scrub || mix(P.coat, P.leaf[1], 0.45);
  const hw = 140 * s * (1 + wring * 0.05), hf = 112 * s * sq, hs = 34 * s, ht = 26 * s;
  // a small damp patch where it sits (what it soaked up, a little leaking out)
  ctx.save(); ctx.translate(x + 10 * s, base + 2 * s); ctx.scale(1, 0.2);
  sheet(closedSmooth([[-190 * s, 0], [-120 * s, -70 * s], [40 * s, -80 * s], [200 * s, -30 * s], [175 * s, 46 * s], [-40 * s, 70 * s]]), mix(P.wallDeep, P.earth, 0.4), { z: 0.4, seed: 1300, noShadow: true, alpha: 0.5 * soak });
  ctx.restore();
  contact(x, base, 165 * s);
  ctx.save(); ctx.translate(x, base);
  // the soft body: a rounded block that bows a little at the sides
  const body = cutPoly([[-hw, 0], [-hw - 6 * s, -hf * 0.5], [-hw, -hf], [hw, -hf], [hw + 6 * s, -hf * 0.5], [hw, 0]], 26 * s);
  sheet(body, col, { z: 0.55, seed: 1301, grain: 1 });
  // the room it soaked up: other people's moods dyed into the felt in soft blotches
  const moods = [P.leaf[1], P.blush, P.wallLight, P.leaf[2], P.coatLight];
  ctx.save(); ctx.clip(body);
  moods.forEach((c, i) => softSpot((rnd(i * 5 + 13) - 0.5) * 1.7 * hw, -hf * (0.2 + 0.6 * rnd(i * 2 + 7)), (44 + 40 * rnd(i + 3)) * s, c, 0.42 * soak));
  ctx.restore();
  // pores: many small irregular cut holes
  for (let i = 0; i < 30; i++) {
    const u = rnd(i * 7.7 + 2), v = rnd(i * 3.1 + 5), rx = (3 + rnd(i * 9.9) * 6) * s, ry = rx * 0.72;
    const p = new Path2D(); p.ellipse(lerp(-hw + 24 * s, hw - 24 * s, u), lerp(-hf + 18 * s, -16 * s, v), rx, ry, rnd(i) * 1.5, 0, TAU);
    sheet(p, shade(col, -0.24), { z: 0.56, seed: 1310 + i, rim: 0.5, grain: 0.4, noShadow: true });
  }
  // the scrub layer on top (the bit that makes it read "kitchen sponge" at a glance), its top face a step lighter
  sheet(cutPoly([[-hw - 2 * s, -hf + 6 * s], [hw + 2 * s, -hf + 6 * s], [hw + 2 * s, -hf - hs], [-hw - 2 * s, -hf - hs]], 10 * s), scrub, { z: 0.58, seed: 1350, grain: 1 });
  sheet(cutPoly([[-hw - 2 * s, -hf - hs + 2 * s], [hw + 2 * s, -hf - hs + 2 * s], [hw - 14 * s, -hf - hs - ht], [-hw + 18 * s, -hf - hs - ht]], 8 * s), shade(scrub, 0.3), { z: 0.585, seed: 1351, grain: 1, rim: 1 });
  ctx.restore();
  return { top: base - hf - hs - ht, w: hw };
}

// ─────────────── CURTAIN ───────────────
// A free-standing curtained nook (no window, no frame): a felt curtain hung on a rod between two slim posts, its hems
// pooling on the table. Behind it, a small cosy nook: a deep back drape, a floor cushion and a little jar light.
// Closing is rest, not coldness: the light behind never goes out, it glows through the felt and a warm seam stays.
// o: close 0..1 (0 tied back, 1 drawn shut), glow 0..1, color, frame (posts/rod), lean (the right panel's edge shifts)
export function curtain(x, base, s, t, o = {}) {
  const close = clamp(o.close ?? 0.35), glow = o.glow ?? 1, col = o.color || mix(P.leaf[2], P.earth, 0.3), wood = o.frame || mix(P.earth, P.coat, 0.5);
  const hw = 150 * s, H0 = 430 * s, rodY = base - H0, fl = 1 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 3.1) * 0.03;
  contact(x, base, 250 * s, 0.4);
  // the nook: a deep warm back drape, lit from inside
  const back = mix(shade(col, -0.42), P.wallDeep, 0.25), nook = cutPoly([[x - hw - 6 * s, base], [x - hw - 6 * s, rodY + 6 * s], [x + hw + 6 * s, rodY + 6 * s], [x + hw + 6 * s, base]], 6 * s);
  sheet(nook, back, { z: 0.44, seed: 1400, grain: 0.9, noShadow: true });
  ctx.save(); ctx.clip(nook);
  for (let i = 0; i < 6; i++) { const fx = x - hw + (i + 0.5) * (2 * hw / 6); sheet(cutPoly([[fx - 14 * s, rodY], [fx + 14 * s, rodY], [fx + 20 * s, base + 4], [fx - 20 * s, base + 4]], 10 * s), shade(back, i % 2 ? -0.08 : 0.05), { z: 0.445, seed: 1401 + i, grain: 0.8, rim: 0.8, noShadow: true }); }
  ctx.globalCompositeOperation = 'lighter';
  softSpot(x + 40 * s, base - 70 * s, 330 * s * fl, WARM, 0.34 * glow); softSpot(x + 60 * s, base - 60 * s, 150 * s * fl, GOLD, 0.34 * glow);
  ctx.restore();
  // a floor cushion and a little jar light (the rest she goes back to)
  const cu = mix(P.cream, P.earth, 0.3);
  sheet(closedSmooth([[x - 140 * s, base - 4 * s], [x - 150 * s, base - 58 * s], [x - 80 * s, base - 96 * s], [x + 10 * s, base - 92 * s], [x + 50 * s, base - 54 * s], [x + 40 * s, base - 4 * s]]), cu, { z: 0.47, seed: 1404, grain: 0.8 });
  sheet(ribbon([[x - 120 * s, base - 52 * s], [x - 50 * s, base - 62 * s], [x + 30 * s, base - 50 * s]], 7 * s), shade(cu, -0.12), { z: 0.475, seed: 1405, rim: 0, noShadow: true, grain: 0.4 });
  const jx = x + 95 * s, jy = base - 6 * s;
  sheet(cutPoly([[jx - 30 * s, jy], [jx + 30 * s, jy], [jx + 34 * s, jy - 62 * s], [jx - 34 * s, jy - 62 * s]], 10 * s), mix(P.cream, GOLD, 0.45), { z: 0.47, seed: 1406, tex: 'paper', grain: 0.5 });
  const fh = 34 * s * fl;
  sheet(closedSmooth([[jx - 10 * s, jy - 30 * s], [jx, jy - 30 * s - fh], [jx + 10 * s, jy - 30 * s], [jx, jy - 22 * s]]), '#FFF4DC', { z: 0.48, seed: 1407, rim: 0.4, grain: 0.3, shadowScale: 0.3 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; softSpot(jx, jy - 40 * s, 110 * s * fl, GOLD, 0.4 * glow); ctx.restore();
  // the posts: two slim felt poles on round feet
  for (const sx of [-1, 1]) {
    const px = x + sx * (hw + 22 * s);
    sheet(cutPoly([[px - 9 * s, base - 6 * s], [px + 9 * s, base - 6 * s], [px + 8 * s, rodY], [px - 8 * s, rodY]], 4 * s), wood, { z: 0.5, seed: 1408 + sx });
    sheet(closedSmooth([[px - 40 * s, base + 4 * s], [px - 30 * s, base - 16 * s], [px + 30 * s, base - 16 * s], [px + 40 * s, base + 4 * s]]), shade(wood, 0.08), { z: 0.66, seed: 1410 + sx });
  }
  // the two panels, gathered on the rod. tie = how far each is tied back. The hems pool on the table.
  const tie = 1 - close, gap = lerp(hw * 0.7, 0, close), sway = Math.sin(t * 0.7) * 3 * s, n = 4, yW = base - H0 * 0.4;
  const panels = [];
  for (const sx of [-1, 1]) {
    const xo = x + sx * (hw + 12 * s), xi = x + sx * gap + (sx > 0 ? (o.lean ?? 0) : 0);
    const wIn = lerp(xi, xo - sx * 40 * s, tie * 0.6), hIn = lerp(xi, wIn, 0.35);   // pinched at the tie, flaring to the hem
    const top = (u) => lerp(xo, xi, u), waist = (u) => lerp(xo + sx * 4 * s, wIn, u), hem = (u) => lerp(xo + sx * 34 * s, hIn, u);
    const path = new Path2D();
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, dip = (i % 2 ? 8 : 0) * s;
      const pts = [[top(u0), rodY + 4 * s], [top(u1), rodY + 4 * s], [waist(u1) + sway * 0.5, yW], [hem(u1) + sway, base + 4 * s + dip], [hem(u0) + sway, base + 4 * s + (8 * s - dip)], [waist(u0) + sway * 0.5, yW]];
      const p = cutPoly(pts, 20 * s); path.addPath(p);
      sheet(p, i % 2 ? shade(col, -0.09) : shade(col, 0.06), { z: 0.55 + i * 0.003, seed: 1420 + i + (sx > 0 ? 10 : 0), grain: 0.9, rim: 1.2 });
    }
    panels.push({ path, xi, xo, sx });
    const tk = clamp((tie - 0.2) * 3); if (tk > 0.02) { const te = lerp(waist(0), wIn + sx * 10 * s, tk); sheet(cutPoly([[waist(0) - sx * 8 * s, yW - 16 * s], [te, yW - 18 * s], [te, yW + 18 * s], [waist(0) - sx * 8 * s, yW + 16 * s]], 8 * s), P.cream, { z: 0.6, seed: 1440 + sx, rim: 0.8 }); }
  }
  // the light behind glows through the felt (it never goes cold), strongest when shut
  for (const pn of panels) { ctx.save(); ctx.clip(pn.path); ctx.globalCompositeOperation = 'lighter'; softSpot(x, base - H0 * 0.35, 300 * s, WARM, (0.05 + 0.16 * close) * glow); ctx.restore(); }
  if (close > 0.55) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const k = (close - 0.55) / 0.45; softSpot(x, base - H0 * 0.45, 90 * s, GOLD, 0.4 * k * glow); softSpot(x, base - 30 * s, 160 * s, WARM, 0.2 * k * glow); ctx.restore(); }
  // the rod, its rings and the round finials
  sheet(cutPoly([[x - hw - 50 * s, rodY - 9 * s], [x + hw + 50 * s, rodY - 9 * s], [x + hw + 50 * s, rodY + 9 * s], [x - hw - 50 * s, rodY + 9 * s]], 8 * s), wood, { z: 0.62, seed: 1450 });
  for (const pn of panels) for (let i = 0; i <= n; i++) { const rx = lerp(pn.xo, pn.xi, i / n); sheet(ring(rx, rodY + 2 * s, 15 * s, 8 * s), shade(wood, 0.12), { z: 0.63, seed: 1451 + i, rim: 0.6, shadowScale: 0.4 }); }
  for (const sx of [-1, 1]) sheet(circlePath(x + sx * (hw + 60 * s), rodY, 22 * s), shade(wood, 0.1), { z: 0.64, seed: 1460 + sx, rim: 0.8 });
  return { top: rodY - 22 * s, w: hw + 82 * s, rodY, gapL: panels[0].xi, gapR: panels[1].xi, waistY: yW };
}

/** A luggage-style name tag hung on a felt string from (ax, ay); the tag's top centre sits at (x, y). */
export function hangTag(ax, ay, x, y, name, s = 1, o = {}) {
  ctx.font = `700 ${Math.round(34 * s)}px 'Fraunces', serif`;
  const tw = ctx.measureText(name).width + name.length * 4 * s, hw = tw / 2 + 30 * s, h = 62 * s, rot = o.rot ?? 0;
  sheet(ribbon([[ax, ay], [lerp(ax, x, 0.5), lerp(ay, y, 0.5) + 14 * s], [x, y + 8 * s]], 5 * s), shade(P.earth, -0.25), { z: 0.7, seed: 1490 + name.length, rim: 0, grain: 0.3, shadowScale: 0.5 });
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  sheet(cutPoly([[-hw + 18 * s, 0], [hw - 18 * s, 0], [hw, 16 * s], [hw, h], [-hw, h], [-hw, 16 * s]], 6 * s), P.card, { z: 0.72, seed: 1495 + name.length, tex: 'paper', grain: 0.5, rim: 1 });
  sheet(circlePath(0, 13 * s, 6 * s), shade(P.card, -0.2), { z: 0.73, seed: 1497, rim: 0, noShadow: true });
  ctx.fillStyle = P.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let cx = -tw / 2; for (const c of name) { const cw = ctx.measureText(c).width; ctx.fillText(c, cx + cw / 2, h * 0.62); cx += cw + 4 * s; }
  ctx.restore();
}

/** A little folded place card (tent card) with a name, standing on the table. */
export function placeCard(x, y, name, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0);
  ctx.font = `700 ${Math.round(36 * s)}px 'Fraunces', serif`;
  const tw = ctx.measureText(name).width + name.length * 4 * s, hw = tw / 2 + 26 * s, h = 64 * s;
  sheet(cutPoly([[-hw + 4, -h - 10 * s], [hw - 4, -h - 10 * s], [hw + 6, 0], [-hw - 6, 0]]), shade(P.card, -0.12), { z: 0.62, seed: 1500 + name.length, tex: 'paper', grain: 0.5 });
  sheet(cutPoly([[-hw, -h], [hw, -h], [hw + 4, 4 * s], [-hw - 4, 4 * s]]), P.card, { z: 0.66, seed: 1501 + name.length, tex: 'paper', grain: 0.5, rim: 1 });
  ctx.fillStyle = P.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let cx = -tw / 2; for (const c of name) { const cw = ctx.measureText(c).width; ctx.fillText(c, cx + cw / 2, -h / 2 + 2 * s); cx += cw + 4 * s; }
  ctx.restore();
}
