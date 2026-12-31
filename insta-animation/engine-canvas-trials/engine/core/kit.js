// Soft Paper Cut: the component kit. Leaves, branches, the girl, the wall world, particles, the cutaway porthole.
// All shapes are cut sheets (paper.js sheet()). All motion is a pure function of t (deterministic, rnd() seeded).
import { ctx, QA, W, H, TAU, clamp, lerp, rnd, eio, eo, plane, pOf } from './lib.js';
import { P, sheet, mix, shade, softSpot, ribbon, closedSmooth, circlePath, smoothTo, shadowRGBA, wall } from './paper.js';
export { P, wall, softSpot, mix, shade };

// ───────────────────────────── leaves & branches ─────────────────────────────
/** Leaf path: base at origin, pointing +x. asym bends the tip a little (hand-cut, never mirror perfect). */
export function leafPath(L, w, asym = 0) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.bezierCurveTo(L * 0.22, -w * (1.02 + asym), L * 0.68, -w * (0.82 + asym * 0.5), L, asym * w * 0.4);
  p.bezierCurveTo(L * 0.68, w * (0.80 - asym * 0.5), L * 0.22, w * (1.0 - asym), 0, 0);
  p.closePath();
  return p;
}
/**
 * One leaf, drawn at (x,y) rotated by ang. The scored centre vein splits it into a lit half and a shaded half,
 * like a folded sheet of felt. o: { z, color, seed, fade, flip }
 */
export function leaf(x, y, ang, L, w, o = {}) {
  const seed = o.seed ?? 0, asym = (rnd(seed * 3.3) - 0.5) * 0.25;
  let col = o.color || P.leaf[Math.floor(rnd(seed * 1.7) * P.leaf.length)];
  if (o.fade) col = mix(col, o.fadeTo || P.wall, o.fade);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  if (o.flip) ctx.scale(1, -1);
  if (o.squash != null) ctx.scale(1, o.squash);
  const p = leafPath(L, w, asym);
  sheet(p, col, { z: o.z ?? 0.5, seed, grain: o.grain ?? 0.8, shadowA: o.shadowA });
  if (!o.plain && L > 26) {
    ctx.save(); ctx.clip(p);
    // shaded half (below the vein): the fold turns away from the key light
    ctx.fillStyle = shadowRGBA(0.13); ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.5, w * 0.12, L, asym * w * 0.4); ctx.lineTo(L, w * 2); ctx.lineTo(0, w * 2); ctx.closePath(); ctx.fill();
    // scored vein: a light crease line beside a dark one
    const vein = (dy, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(L * 0.04, dy); ctx.quadraticCurveTo(L * 0.5, w * 0.12 + dy, L * 0.9, asym * w * 0.36 + dy); ctx.stroke(); };
    vein(-1.2, 'rgba(255,240,230,0.33)', Math.max(1.2, L * 0.012));
    vein(1.4, shadowRGBA(0.28), Math.max(1, L * 0.01));
    // two or three faint side veins
    if (L > 70) for (let k = 1; k <= 3; k++) {
      const u = 0.22 + k * 0.18; ctx.strokeStyle = 'rgba(255,240,230,0.14)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(L * u, w * 0.1); ctx.lineTo(L * (u + 0.13), -w * 0.55); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * A branch: a tapered cut stem with leaves alternating along it, swaying from its base.
 * spec: { x, y, ang, len, bend, leaves, leafL, leafW, seed, z, sway (rad), fade, thick, color }
 * Leaves get smaller toward the tip. Returns tip position (for hand-offs).
 */
export function branch(spec, t) {
  if (QA.hideFront && (spec.z ?? 0.6) >= 0.8) return;
  plane(pOf(spec.z ?? 0.6), () => branch_(spec, t));
}
function branch_(spec, t) {
  const s = { leaves: 7, leafL: 150, leafW: 52, bend: 0.25, sway: 0.035, thick: 16, z: 0.6, ...spec };
  const seed = s.seed ?? 1;
  const sw = Math.sin(t * (0.55 + rnd(seed) * 0.25) + rnd(seed + 2) * TAU) * s.sway
    + Math.sin(t * (1.3 + rnd(seed + 5) * 0.4) + rnd(seed + 7) * TAU) * s.sway * 0.35 + (s.gust || 0);
  ctx.save();
  ctx.translate(s.x, s.y); ctx.rotate(s.ang + sw);
  // stem as a polyline bending to one side; sway bends the outer part more
  const N = 14, pts = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, bend = s.bend + sw * 1.6;
    pts.push([u * s.len, Math.sin(u * Math.PI * 0.85) * s.len * bend * 0.32 * u]);
  }
  const stemCol = s.stemColor || mix(s.color || P.leaf[0], P.wallDeep, 0.2);
  sheet(ribbon(pts, (u) => lerp(s.thick, s.thick * 0.28, u)), s.fade ? mix(stemCol, P.wall, s.fade) : stemCol, { z: s.z, seed: seed + 40, grain: 0.7, rim: 1.2 });
  // leaves
  for (let k = 0; k < s.leaves; k++) {
    const u = 0.16 + (k / Math.max(1, s.leaves - 1)) * 0.82;
    const idx = Math.min(N, Math.round(u * N)), [px, py] = pts[idx];
    const side = k % 2 ? 1 : -1, size = lerp(1.0, 0.62, u) * (0.85 + rnd(seed * 11 + k) * 0.3);
    const flutter = Math.sin(t * (1.6 + rnd(seed + k) * 0.8) + k * 1.7 + seed) * 0.07;
    const a = side * (0.62 + rnd(seed * 5 + k) * 0.35) - 0.08 + flutter;
    const cols = s.colors || P.leaf;
    leaf(px, py, a, s.leafL * size, s.leafW * size, {
      z: s.z, seed: seed * 31 + k, fade: s.fade, color: cols[Math.floor(rnd(seed * 13 + k * 3.1) * cols.length)]
    });
  }
  // terminal leaf
  const [tx, ty] = pts[N];
  leaf(tx, ty, 0.05 + Math.sin(t * 1.4 + seed) * 0.06, s.leafL * 0.6, s.leafW * 0.6, { z: s.z, seed: seed * 31 + 99, fade: s.fade, color: (s.colors || P.leaf)[2] });
  ctx.restore();
}

// ───────────────────────────── the wall world ─────────────────────────────
/** A paper disc (sun / moon). Pale cream felt with a faint inner mottling. */
export function disc(x, y, r, o = {}) { plane(pOf(o.z ?? 0.12), () => disc_(x, y, r, o)); }
function disc_(x, y, r, o) {
  sheet(circlePath(x, y, r), o.color || P.cream, { z: o.z ?? 0.12, seed: 404, grain: 0.95 });
  ctx.save(); ctx.clip(circlePath(x, y, r));
  for (let k = 0; k < 7; k++) {
    softSpot(x + (rnd(k * 3.1) - 0.5) * r * 1.2, y + (rnd(k * 7.7) - 0.5) * r * 1.2, r * (0.2 + rnd(k) * 0.25), P.earth, 0.12);
  }
  ctx.restore();
}
/** Little cut birds: a flat 'v' that flaps. */
export function birds(x, y, n, t, o = {}) { plane(pOf(0.15), () => birds_(x, y, n, t, o)); }
function birds_(x, y, n, t, o) {
  const s = o.scale ?? 1;
  for (let i = 0; i < n; i++) {
    const bx = x + (rnd(i * 4.4) - 0.3) * 260 * s + t * (o.speed ?? 14), by = y + (rnd(i * 2.2) - 0.5) * 120 * s + Math.sin(t * 0.8 + i) * 6;
    const f = Math.sin(t * 7 + i * 2.1), sz = (16 + rnd(i * 9) * 10) * s;
    const p = new Path2D();
    p.moveTo(bx - sz, by - sz * 0.35 * f); p.quadraticCurveTo(bx - sz * 0.4, by - sz * 0.15 * f, bx, by + sz * 0.15);
    p.quadraticCurveTo(bx + sz * 0.4, by - sz * 0.15 * f, bx + sz, by - sz * 0.35 * f);
    p.quadraticCurveTo(bx + sz * 0.4, by + sz * 0.05, bx, by + sz * 0.35); p.quadraticCurveTo(bx - sz * 0.4, by + sz * 0.05, bx - sz, by - sz * 0.35 * f);
    sheet(p, o.color || P.leafFront, { z: 0.15, seed: 700 + i, rim: 0.8, grain: 0.5 });
  }
}
/**
 * A band of background foliage: rolling clumps (scalloped top edge) cut from one sheet, filled to the bottom.
 * Far bands are lighter and fade toward the wall; near bands are darker.
 */
export function foliageBand(y, o = {}) { plane(pOf(o.z ?? 0.3), () => foliageBand_(y, o)); }
function foliageBand_(y, o) {
  const seed = o.seed ?? 1, r = o.r ?? 70, shift = o.shift ?? 0, amp = o.amp ?? 60;
  // clumps = circles along the band; the silhouette is their upper envelope (scalloped, with soft cusps)
  const clumps = [];
  const step = r * 1.15, k0 = Math.floor((-shift - 400) / step), k1 = Math.ceil((W - shift + 400) / step);
  for (let k = k0; k <= k1; k++) {
    const rr = r * (0.75 + rnd(seed * 7 + k * 1.3) * 0.55);
    clumps.push([k * step + shift + (rnd(seed + k * 2.1) - 0.5) * r * 0.5, y + Math.sin(k * 0.55 + seed) * amp * 0.6 + (rnd(seed * 3 + k) - 0.5) * amp * 0.5 + rr * 0.35, rr]);
  }
  const p = new Path2D();
  p.moveTo(-300, H + 400);
  for (let x = -300; x <= W + 300; x += 5) {
    let top = y + amp * 1.5;
    for (const [cx, cy, rr] of clumps) { const dx = x - cx; if (Math.abs(dx) < rr) top = Math.min(top, cy - Math.sqrt(rr * rr - dx * dx)); }
    p.lineTo(x, top);
  }
  p.lineTo(W + 300, H + 400); p.closePath();
  sheet(p, o.color, { z: o.z ?? 0.3, seed: seed + 300, grain: 0.85, shadowA: 0.9 });
}

// ───────────────────────────── the cast (people.js) ─────────────────────────────
export { person, girl, blinkAt, PRESETS, tok } from './people.js';

// ───────────────────────────── particles ─────────────────────────────
/** Falling leaves and paper dust. wind shifts them sideways; dens 0..1. */
export function fallingLeaves(t, o = {}) {
  if (QA.hideFront) return;
  plane(pOf(o.z ?? 0.75), () => fallingLeaves_(t, o));
}
function fallingLeaves_(t, o) {
  const n = o.n ?? 9, wind = o.wind ?? 0.4;
  for (let i = 0; i < n; i++) {
    const sp = 70 + rnd(i * 3.3) * 60, life = (H + 300) / sp, ph = rnd(i * 7.1) * life;
    const u = ((t + ph) % life) / life;
    const y = -150 + u * (H + 300);
    const x = ((rnd(i * 5.9) * W + Math.sin(t * 0.9 + i * 2) * 90 + wind * 280 * u * life * 0.2) % (W + 200) + W + 200) % (W + 200) - 100;
    const spin = t * (0.8 + rnd(i) * 0.9) + i;
    const sz = (o.size ?? 46) * (0.7 + rnd(i * 2.7) * 0.6);
    leaf(x, y, spin, sz, sz * 0.36, { z: o.z ?? 0.75, seed: 900 + i, squash: Math.cos(spin * 1.3), plain: true, color: P.leaf[(i % 3) + 1] });
  }
}
export function dust(t, o = {}) { plane(1.15, () => dust_(t, o)); }
function dust_(t, o) {
  const n = o.n ?? 26;
  for (let i = 0; i < n; i++) {
    const x = (rnd(i * 1.9) * W + t * (8 + rnd(i) * 14) + Math.sin(t * 0.6 + i) * 20) % W;
    const y = (rnd(i * 4.3) * H - t * (6 + rnd(i * 3) * 10) + H * 4) % H;
    const a = 0.25 + 0.35 * Math.sin(t * 1.2 + i * 1.7) ** 2;
    ctx.fillStyle = `rgba(255,240,228,${a * (o.alpha ?? 1)})`;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + rnd(i * 6) * 2.4, 0, TAU); ctx.fill();
  }
}

// ───────────────────────────── the cutaway porthole ─────────────────────────────
/**
 * A round window cut into the wall showing skin as stacked felt strata with blood-vessel ribbons.
 * open 0..1 = vessel width (0 = squeezed shut, 1 = wide open), flowAmt = how many warm cells travel, heat = glow.
 */
export function skinCutaway(cx, cy, R, t, o = {}) {
  const open = o.open ?? 0.5, heat = o.heat ?? 0.3;
  // the rim: a thick ring sheet with a deckled edge
  const ring = new Path2D();
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU, r = R + 34 + (rnd((i % 64) * 3.1) - 0.5) * 6; i ? ring.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ring.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ring.closePath(); ring.arc(cx, cy, R, 0, TAU, true);
  const win = circlePath(cx, cy, R);
  ctx.save(); ctx.clip(win);
  // strata (top = skin surface, cream; deeper = pinker, then deep red)
  const layers = [[P.cream, -R], [mix(P.leaf[3], P.cream, 0.35), -R * 0.42], [P.leaf[3], -R * 0.05], [P.leaf[2], R * 0.38], [P.leaf[1], R * 0.72]];
  layers.forEach(([c, y0], i) => {
    const pts = [];
    for (let k = 0; k <= 10; k++) pts.push([cx - R - 40 + k * (R * 2 + 80) / 10, cy + y0 + Math.sin(k * 1.3 + i) * 10]);
    const p = new Path2D(); p.moveTo(cx - R - 60, cy + R + 60); p.lineTo(pts[0][0], pts[0][1]); smoothTo(p, pts, false); p.lineTo(cx + R + 60, cy + R + 60); p.closePath();
    sheet(p, c, { z: 0.15 + i * 0.05, seed: 120 + i, grain: 0.7 });
  });
  // vessels: three wavy ribbons; the upper ones are the near-surface capillaries
  const vessels = [[-R * 0.62, 0.55], [-R * 0.2, 0.8], [R * 0.25, 1.0], [R * 0.6, 1.2]];
  vessels.forEach(([dy, k], j) => {
    const pts = [];
    for (let q = 0; q <= 16; q++) { const u = q / 16; pts.push([cx - R - 30 + u * (R * 2 + 60), cy + dy + Math.sin(u * 7 + j * 1.9) * 16]); }
    const wv = lerp(5, 30, open) * k;
    sheet(ribbon(pts, wv), mix(P.blood, P.leaf[0], 0.2 * j), { z: 0.45, seed: 160 + j, rim: 1.2 });
    // warm cells riding the vessel
    const nCells = Math.round((o.cells ?? 1) * 6);
    for (let c = 0; c < nCells; c++) {
      const u = ((t * (0.14 + 0.05 * j) * (0.3 + open) + c / nCells + rnd(j * 9 + c) * 0.1) % 1);
      const qi = u * 16, i0 = Math.floor(qi), f = qi - i0, a0 = pts[i0], a1 = pts[Math.min(16, i0 + 1)];
      const px = lerp(a0[0], a1[0], f), py = lerp(a0[1], a1[1], f);
      sheet(circlePath(px, py, Math.max(3, wv * 0.32)), P.bloodLight, { z: 0.5, seed: 170 + c, rim: 0.6, grain: 0.4, shadowScale: 0.4 });
    }
  });
  if (heat > 0) softSpot(cx, cy - R * 0.5, R * 1.1, P.bloodLight, 0.35 * heat);
  ctx.restore();
  sheet(ring, P.wallDeep, { z: 0.7, seed: 190 });
}

/** A felt heart (the body's warm core). */
export function heart(x, y, s, o = {}) {
  const p = new Path2D();
  p.moveTo(x, y + s * 0.9);
  p.bezierCurveTo(x - s * 1.25, y + s * 0.05, x - s * 0.9, y - s * 0.95, x, y - s * 0.38);
  p.bezierCurveTo(x + s * 0.9, y - s * 0.95, x + s * 1.25, y + s * 0.05, x, y + s * 0.9);
  sheet(p, o.color || P.blood, { z: o.z ?? 0.55, seed: 210 });
}

/** A cut-paper frost star for "cold" beats: six chunky rounded petals around a button (cream felt). */
export function frost(x, y, r, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const p = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, c = Math.cos(a), s = Math.sin(a), w = r * 0.26;
    p.moveTo(0, 0);
    p.bezierCurveTo(c * r * 0.4 - s * w, s * r * 0.4 + c * w, c * r - s * w * 0.6, s * r + c * w * 0.6, c * r, s * r);
    p.bezierCurveTo(c * r + s * w * 0.6, s * r - c * w * 0.6, c * r * 0.4 + s * w, s * r * 0.4 - c * w, 0, 0);
  }
  p.moveTo(r * 0.3, 0); p.arc(0, 0, r * 0.3, 0, TAU);
  sheet(p, o.color || P.cream, { z: o.z ?? 0.6, seed: 220 + Math.round(r), rim: 1, grain: 0.5 });
  ctx.restore();
}
