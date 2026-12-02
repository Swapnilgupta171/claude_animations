// Jointed paper-silhouette figure: faceless, expression by posture + a few cut details (eye, brow, scarf).
// Local units: feet at the origin, ~430 units tall, facing +x. All motion is driven by the caller's pose values.
import { ctx, TAU, lerp, clamp, stepped } from './lib.js';
import { CV, mix, sheet } from './toolkit.js';

const L1 = 84, L2 = 74, HIP = [0, -150], SH = [6, -322], NECK = [2, -352], HEAD = [6, -392];

// 2-bone IK in local units (relative to the shoulder): returns upper-arm angle and relative forearm angle
export function ik(dx, dy, bend = 1) {
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const aA = base - bend * a, ex = L1 * Math.cos(aA), ey = L1 * Math.sin(aA);
  const aF = Math.atan2(Math.sin(base) * d - ey, Math.cos(base) * d - ex);
  return { aA, aB: aF - aA };
}
// IK angles that put the near hand on a screen point for a figure placed at (x,y,s,flip) with a given lean
export function reach(x, y, s, lean, tx, ty, flip = 1, bend = 1) {
  let lx = (tx - x) / (s * flip), ly = (ty - y) / s;
  const dx = lx - HIP[0], dy = ly - HIP[1], c = Math.cos(-lean), sn = Math.sin(-lean);
  lx = HIP[0] + dx * c - dy * sn; ly = HIP[1] + dx * sn + dy * c;
  return ik(lx - SH[0], ly - SH[1], bend);
}

// a limb segment from (0,0) to (len,0): a tapered bar with round ends, so joints never show a gap
const limb = (len, w0, w1) => {
  const p = new Path2D();
  p.moveTo(0, -w0 / 2); p.lineTo(len, -w1 / 2); p.lineTo(len, w1 / 2); p.lineTo(0, w0 / 2); p.closePath();
  p.moveTo(w0 / 2, 0); p.arc(0, 0, w0 / 2, 0, TAU);
  p.moveTo(len + w1 / 2, 0); p.arc(len, 0, w1 / 2, 0, TAU);
  return p;
};
// Elbows bend one way only. Forearm flexion is always counter-clockwise relative to the upper arm (the arm's own front),
// so any pose value is read as an amount of bend and can never fold backwards.
const flex = (v) => -clamp(Math.abs(v ?? 0), 0, 2.6);
// head in profile: skull, forehead, nose, lips, chin, jaw (cuttable from card)
function skullPath() {
  const [cx, cy] = HEAD, p = new Path2D();
  p.moveTo(cx - 30, cy + 4);
  p.bezierCurveTo(cx - 36, cy - 30, cx - 8, cy - 40, cx + 16, cy - 33);
  p.bezierCurveTo(cx + 28, cy - 29, cx + 32, cy - 18, cx + 31, cy - 8);
  p.lineTo(cx + 33, cy - 5); p.lineTo(cx + 47, cy + 6); p.lineTo(cx + 33, cy + 12);
  p.lineTo(cx + 34, cy + 16); p.lineTo(cx + 31, cy + 19); p.lineTo(cx + 33, cy + 22);
  p.bezierCurveTo(cx + 33, cy + 30, cx + 26, cy + 38, cx + 14, cy + 38);
  p.bezierCurveTo(cx + 2, cy + 38, cx - 16, cy + 34, cx - 26, cy + 24);
  p.bezierCurveTo(cx - 32, cy + 16, cx - 32, cy + 10, cx - 30, cy + 4);
  p.closePath();
  return p;
}
const poly = (pts) => { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) p.lineTo(...pts[i]); p.closePath(); return p; };

/**
 * figure(x, y, s, pose, opts)
 * pose: lean, head, eye (0 squint .. 1 open .. 1.5 wide), brow (-1 raised .. 1 furrowed), aA/aB near arm, bA/bB far arm, t (for scarf flutter)
 * opts: flip, hat ('cone'|'cap'), glasses, noEye, es (eye scale), peel {u, inner(ctx)} for the cutaway skull
 * returns { hand:[x,y], head:[x,y] } in screen space
 */
export function figure(x, y, s, p = {}, o = {}) {
  const C = o.color || CV.void, FAR = mix(CV.void, CV.ridge[2], 0.3), flip = o.flip ? -1 : 1;
  const fancy = s >= 0.7, k = 1 / s;
  const part = (path, col, z = 0.5) => { if (fancy) sheet(path, col, z, 'nonzero', 0.16, k); else { ctx.fillStyle = col; ctx.fill(path); } };
  const lean = p.lean || 0, head = p.head || 0, eye = p.eye ?? 1, brow = p.brow || 0;
  const aA = p.aA ?? 1.2, aB = flex(p.aB ?? 0.25), bA = p.bA ?? 1.25, bB = flex(p.bB ?? 0.25);
  const ts = stepped(p.t ?? 0, 12);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * flip, s);

  // legs: thigh + shin + flat foot. Walking swings the thigh and bends the knee backwards only, like a real step.
  const walking = p.walk != null, bob = walking ? Math.abs(Math.sin(p.walk)) * 5 : 0;
  for (const [lx, ph] of [[-8, 0], [12, Math.PI]]) {
    const phi = walking ? p.walk + ph : 0, th = walking ? -0.5 * Math.sin(phi) : 0, kn = walking ? 0.9 * Math.max(0, Math.cos(phi)) : 0;
    ctx.save(); ctx.translate(lx, -150 - bob); ctx.rotate(th);
    part(poly([[-11, 0], [11, 0], [9, 76], [-9, 76]]), C, 0.4);
    ctx.translate(0, 76); ctx.rotate(kn);
    part(poly([[-9, 0], [9, 0], [7, 74 + bob], [-7, 74 + bob]]), C, 0.4);
    ctx.translate(0, 74 + bob); ctx.rotate(-(th + kn));
    part(poly([[-9, -6], [9, -6], [28, 0], [-9, 0]]), C, 0.4);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(HIP[0], HIP[1]); ctx.rotate(lean); ctx.translate(-HIP[0], -HIP[1]);

  // far arm (slightly lighter, behind the body)
  ctx.save(); ctx.translate(SH[0] - 6, SH[1] + 2); ctx.rotate(bA);
  part(limb(L1, 17, 13), FAR, 0.3);
  ctx.translate(L1, 0); ctx.rotate(bB);
  part(limb(L2, 13, 10), FAR, 0.3);
  ctx.translate(L2, 0); const fh = new Path2D(); fh.arc(0, 0, 10, 0, TAU); part(fh, FAR, 0.3);
  ctx.restore();

  if (o.back) { ctx.save(); o.back(); ctx.restore(); }   // things carried on the back, drawn in local units
  // cloak
  part(poly([[-58, -50], [60, -50], [40, -150], [34, -300], [20, -340], [-26, -340], [-36, -300], [-42, -150]]), C, 0.5);
  if (o.chest) {   // a round window in the chest that shows what the figure is feeling
    ctx.save();
    const wc = [8, -262], win = new Path2D(); win.ellipse(wc[0], wc[1], 17, 22, 0, 0, TAU); ctx.clip(win);
    ctx.fillStyle = '#0F2A3D'; ctx.fillRect(wc[0] - 24, wc[1] - 28, 48, 56);
    o.chest(wc[0], wc[1]);
    ctx.restore();
    ctx.strokeStyle = 'rgba(244,221,166,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(wc[0], wc[1], 17.5, 22.5, 0, 0, TAU); ctx.stroke();
  }

  // scarf trailing behind the neck, 12 fps flutter
  {
    const pts = [], top = [];
    for (let i = 0; i <= 7; i++) {   // drapes back and down under gravity, with a small wave in the wind
      const u = i / 7, fx = -8 - i * 12, fy = -350 + i * i * 1.25 + Math.sin(ts * 3.2 + i * 0.9) * 5 * u;
      top.push([fx, fy - (9 - 5 * u)]); pts.push([fx, fy + (9 - 5 * u)]);
    }
    part(poly([...top, ...pts.reverse()]), mix(CV.peach, CV.void, 0.2), 0.5);
  }

  // head group
  ctx.save();
  ctx.translate(NECK[0], NECK[1]); ctx.rotate(head); ctx.translate(-NECK[0], -NECK[1]);
  part(poly([[-2, -340], [10, -340], [10, -362], [-2, -362]]), C, 0.4);   // neck
  const sk = skullPath();
  part(sk, C, 0.5);
  if (o.peel && o.peel.u > 0) {
    // a hinged side window swings open on the skull and shows the brain inside
    const u = clamp(o.peel.u, 0, 1.2), wc = [HEAD[0] - 6, HEAD[1] - 4];
    ctx.save();
    const win = new Path2D(); win.ellipse(wc[0], wc[1], 21, 20, 0, 0, TAU); ctx.clip(win);
    ctx.fillStyle = mix(CV.void, CV.ridge[2], 0.4); ctx.fillRect(wc[0] - 30, wc[1] - 30, 60, 60);
    if (o.peel.inner) o.peel.inner(wc[0], wc[1]);
    ctx.restore();
    ctx.save();
    ctx.translate(wc[0] - 21, wc[1]); ctx.scale(lerp(1, -0.15, Math.min(u, 1)), 1); ctx.translate(-(wc[0] - 21), -wc[1]);
    const door = new Path2D(); door.ellipse(wc[0], wc[1], 21, 20, 0, 0, TAU);
    part(door, mix(C, CV.ridge[2], 0.25), 0.8);
    ctx.restore();
  }
  if (o.hat === 'cone') part(poly([[HEAD[0] - 24, HEAD[1] - 22], [HEAD[0] + 24, HEAD[1] - 20], [HEAD[0] + 2, HEAD[1] - 82]]), mix(C, CV.ridge[2], 0.35), 0.5);
  if (o.hat === 'cap') part(poly([[HEAD[0] - 28, HEAD[1] - 14], [HEAD[0] + 34, HEAD[1] - 16], [HEAD[0] + 40, HEAD[1] - 26], [HEAD[0] - 20, HEAD[1] - 40]]), mix(C, CV.ridge[2], 0.35), 0.5);
  // eye + brow (cut details, pale)
  const ex = HEAD[0] + 17, ey = HEAD[1] - 5, es = o.es || 1;
  if (!o.noEye) {
    ctx.fillStyle = CV.pale;
    ctx.beginPath(); ctx.ellipse(ex, ey, 4.6 * es, Math.max(1.0, 5.2 * eye) * es, 0, 0, TAU); ctx.fill();
    if (eye > 0.5) { ctx.fillStyle = CV.void; ctx.beginPath(); ctx.arc(ex + 1.2 * es, ey, 1.9 * es, 0, TAU); ctx.fill(); }
  }
  if (!(o.peel && o.peel.u > 0.3)) {   // the brow stays hidden once the camera is inside the skull
    ctx.strokeStyle = 'rgba(207,224,250,0.9)'; ctx.lineWidth = 2.8 * es; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(HEAD[0] + 8, HEAD[1] - 16 - 5 * brow); ctx.lineTo(HEAD[0] + 27, HEAD[1] - 16 + 6 * brow); ctx.stroke();
  }
  if (o.phones) {   // headphones
    ctx.strokeStyle = '#C98B5A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(HEAD[0] - 2, HEAD[1] - 2, 34, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    sheet(poly([[HEAD[0] - 14, HEAD[1] - 2], [HEAD[0] + 8, HEAD[1] - 2], [HEAD[0] + 8, HEAD[1] + 20], [HEAD[0] - 14, HEAD[1] + 20]]), '#C98B5A', 0.6, 'nonzero', 0.2, fancy ? k : 1);
  }
  if (o.mask > 0) {   // the smiling paper mask ("I'm fine"), pulled up from below the chin
    const mk0 = clamp(o.mask);
    ctx.save(); ctx.translate(HEAD[0] + 7, HEAD[1] + 2 + (1 - mk0) * 80); ctx.globalAlpha = Math.min(1, mk0 * 3);
    const mk = new Path2D(); mk.ellipse(0, 0, 25, 33, 0, 0, TAU);
    part(mk, '#E8D6B0', 0.7);
    ctx.strokeStyle = '#0C2036'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-8, -6, 4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -6, 4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 4, 14, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }
  if (o.glasses) { ctx.strokeStyle = CV.lens; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(ex, ey, 9, 0, TAU); ctx.stroke(); }
  ctx.restore();

  // near arm
  ctx.save(); ctx.translate(SH[0], SH[1]); ctx.rotate(aA);
  const riv = () => { if (fancy) { ctx.fillStyle = 'rgba(244,221,166,0.5)'; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, TAU); ctx.fill(); } };
  part(limb(L1, 20, 15), C, 0.6);
  riv();
  ctx.translate(L1, 0); ctx.rotate(aB);
  part(limb(L2, 15, 11), C, 0.6);
  riv();
  ctx.translate(L2, 0); const nh = new Path2D(); nh.arc(0, 0, 11, 0, TAU); part(nh, C, 0.6);
  ctx.restore();
  ctx.restore(); // lean group
  ctx.restore();

  const toScreen = (lx, ly) => {
    const dx = lx - HIP[0], dy = ly - HIP[1], c = Math.cos(lean), sn = Math.sin(lean);
    return [x + flip * s * (HIP[0] + dx * c - dy * sn), y + s * (HIP[1] + dx * sn + dy * c)];
  };
  return {
    hand: toScreen(SH[0] + L1 * Math.cos(aA) + L2 * Math.cos(aA + aB), SH[1] + L1 * Math.sin(aA) + L2 * Math.sin(aA + aB)),
    head: toScreen(HEAD[0], HEAD[1])
  };
}
