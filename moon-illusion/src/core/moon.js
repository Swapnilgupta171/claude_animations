// The Moon Illusion: Cobalt Violet papercut diorama. Every value below is a pure function of t.
// Layer stack (back -> front): sky plate, stars, moon, far ridge, mid ridge (+trees/rooftops),
// near ridge (+walker), hand-held ring card, magnifier, torn aperture frame, curtain card.
import { ctx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, stepped, markProp } from './lib.js';
import { L, Le, Wd } from './timing.js';
import { PAL, applyPaperGrain } from './kit.js';

export const CV = {
  void: '#070D26',
  sky: ['#0F1F6B', '#2547D0', '#4F7BF2'],
  ridge: ['#6B55C2', '#4D3B9E', '#2B2F7E'],
  peach: '#D9A08A',
  pale: '#CFE0FA',
  lens: '#9A8BE0'
};
// Bind the shared kit palette to Cobalt Violet so any kit helper stays on-palette
Object.assign(PAL, { preset: 'cobalt-violet', void: CV.void, card: CV.void, cardEdge: CV.ridge[2], shadow: 'rgba(7,13,38,0.55)', goldPin: CV.lens });

// ---------- tiny helpers ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, u) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join('');
};
const rgba = (h, a) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };

// keyframes: [time, value, ease?]; eased (eio default) between neighbours, held outside the range
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) return lerp(v0, v1, (e || eio)(t1 > t0 ? (t - t0) / (t1 - t0) : 1));
  }
  return keys[keys.length - 1][1];
}
const sorted = (k) => k.slice().sort((a, b) => a[0] - b[0]);

// One sheet of cut cardstock: light bevel on the lit (upper-left) edge, shadow cast down-right onto the layer behind
function sheet(p, base, z, rule = 'nonzero', rim = 0.2) {
  ctx.save();
  ctx.shadowColor = 'rgba(7,13,38,0.5)';
  ctx.shadowBlur = 4 + 18 * z;
  ctx.shadowOffsetX = 3 + 6 * z;
  ctx.shadowOffsetY = 5 + 10 * z;
  ctx.fillStyle = mix(base, '#ffffff', rim);
  ctx.fill(p, rule);
  ctx.restore();
  ctx.save();
  ctx.clip(p, rule);
  ctx.translate(2.2, 3.2);
  ctx.fillStyle = base;
  ctx.fill(p, rule);
  ctx.restore();
}

// ---------- static geometry ----------
function makeRidge(seed, base, amp, step = 64) {
  const pts = [];
  for (let x = -96; x <= W + 96; x += step) {
    const i = (x + 96) / step;
    pts.push([x, base + (rnd(seed + i * 1.7) - 0.5) * amp + Math.sin(x * 0.004 + seed) * amp * 0.35]);
  }
  return pts;
}
const ridgeY = (pts, x) => {
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) { const u = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], u); }
  }
  return pts[pts.length - 1][1];
};
function ridgePath(pts) {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of pts) p.lineTo(x, y);
  p.lineTo(W + 96, 2600); p.lineTo(-96, 2600); p.closePath();
  return p;
}
const FAR = makeRidge(11, 990, 110, 72);
const MID = makeRidge(37, 1050, 90, 60);
const NEAR = makeRidge(71, 1120, 70, 56);
const FG = makeRidge(97, 1375, 60, 52);                 // foreground sheet under the caption band (darkest ridge)
const FG_COL = mix(CV.ridge[2], CV.void, 0.5);
const DROP = { far: 1000, mid: 1200, near: 1420, fg: 1800 };   // how far each ridge sinks when the camera tilts up (nearer = further = parallax)

// torn aperture frame: dense dark edges, open centre, deckled rim
const FRAME = (() => {
  const p = new Path2D();
  p.rect(-80, -80, W + 160, H + 160);
  const N = 120;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU, n = (rnd(i * 2.7) - 0.5) * 40 + Math.sin(a * 5) * 16;
    const x = 540 + Math.cos(a) * (528 + n), y = 960 + Math.sin(a) * (915 + n * 1.2);
    i ? p.lineTo(x, y) : p.moveTo(x, y);
  }
  p.closePath();
  return p;
})();

const STARS = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i * 3.1 + 1) * W, y: rnd(i * 5.7 + 2) * 1500, r: 3.2 + rnd(i * 2.3) * 2, a: 0.35 + rnd(i * 7.9) * 0.65 }));
const CRATERS = [[-0.35, -0.25, 0.2], [0.3, 0.1, 0.28], [-0.05, 0.45, 0.15], [0.45, -0.35, 0.12], [-0.45, 0.25, 0.1]];

// small silhouette walker (100 px tall, about 5% of frame), jointed, 12 fps stepped
function walker(x, y, t, armUp, headUp) {
  const ts = stepped(t, 12), sw = Math.sin(ts * 2.4) * 0.5;
  const C = CV.void;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = C;
  // legs
  ctx.beginPath(); ctx.moveTo(-8, -42); ctx.lineTo(-2, -42); ctx.lineTo(-4 + sw, 0); ctx.lineTo(-10 + sw, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -42); ctx.lineTo(8, -42); ctx.lineTo(10 - sw, 0); ctx.lineTo(4 - sw, 0); ctx.closePath(); ctx.fill();
  // cloak
  ctx.beginPath(); ctx.moveTo(-9, -80); ctx.lineTo(10, -80); ctx.lineTo(16, -34); ctx.lineTo(-15, -34); ctx.closePath(); ctx.fill();
  // arm (raised toward the moon)
  ctx.save();
  ctx.translate(8, -74);
  ctx.rotate(lerp(0.5, -2.35, armUp));
  ctx.fillRect(-2.5, 0, 5, 30);
  ctx.restore();
  // head
  ctx.save();
  ctx.translate(1, -88);
  ctx.rotate(-0.5 * headUp);
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(3, 6); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function tree(x, y, h) {
  const p = new Path2D();
  p.moveTo(x - h * 0.28, y); p.lineTo(x - h * 0.05, y - h * 0.45); p.lineTo(x - h * 0.2, y - h * 0.45);
  p.lineTo(x, y - h); p.lineTo(x + h * 0.2, y - h * 0.45); p.lineTo(x + h * 0.05, y - h * 0.45); p.lineTo(x + h * 0.28, y);
  p.closePath();
  return p;
}
function roof(x, y, w, h) {
  const p = new Path2D();
  p.moveTo(x - w / 2, y); p.lineTo(x - w / 2, y - h * 0.55); p.lineTo(x - w * 0.62, y - h * 0.55);
  p.lineTo(x, y - h); p.lineTo(x + w * 0.62, y - h * 0.55); p.lineTo(x + w / 2, y - h * 0.55); p.lineTo(x + w / 2, y);
  p.closePath();
  return p;
}

// ---------- the world, as a function of time ----------
export function makeWorld() {
  const l = (i) => L(i), le = (i) => Le(i);
  const cn1 = Wd('coin', 1, 's'), cv2 = Wd('covers', 2, 's'), cp2 = Wd('completely', 2, 'e');
  const atmE = Wd('atmosphere', 5, 'e');
  const trees8 = Wd('trees', 8, 's'), roofs8 = Wd('rooftops', 8, 's');
  const rises = Wd('rises', 11, 's'), cn11 = Wd('coin', 11, 's'), ag11 = Wd('again', 11, 's');
  const dur = le(11) + 1.5;

  // landscape sink (0 = horizon low, 1 = camera tilted up to empty sky)
  const hzK = sorted([[0, 0], [l(3) + 0.2, 0], [le(3) - 0.15, 1], [l(7), 1], [l(7) + 1.7, 0], [l(9), 0], [l(9) + 2.0, 1], [rises, 1], [rises + 1.4, 0], [dur + 5, 0]]);
  const myK = sorted([[0, 820], [l(7), 820], [l(7) + 1.7, 930], [l(9), 930], [l(9) + 2.0, 740], [rises, 740], [rises + 1.3, 820], [dur + 5, 820]]);
  const mrK = sorted([[0, 300], [cv2 - 0.15, 300], [cp2 + 0.1, 88], [ag11 - 0.05, 88], [ag11 + 0.9, 300], [dur + 5, 300]]);
  const wmK = sorted([[0, 0], [l(3) + 0.2, 0], [le(3), 1], [l(7), 1], [l(7) + 1.7, 0], [l(9), 0], [l(9) + 2.0, 1], [rises, 1], [rises + 1.3, 0], [dur + 5, 0]]);
  const pyK = sorted([[0, -1100], [cn1 - 0.4, -1100], [cn1 + 0.3, 0, eob], [l(7), 0], [l(7) + 0.8, -1100], [cn11 - 0.4, -1100], [cn11 + 0.3, 0, eob], [ag11 - 0.2, 0], [ag11 + 0.5, -1100], [dur + 5, -1100]]);
  const lxK = sorted([[0, -600], [l(5) + 0.1, -600], [atmE, 540], [l(6) + 0.47, 540], [l(6) + 0.48, -600], [dur + 5, -600]]);
  const armK = sorted([[0, 0], [l(7), 0], [l(7) + 0.9, 1], [l(8), 1], [l(8) + 0.8, 0], [dur + 5, 0]]);
  const CURT = { a: l(6), d: 0.95, w: 2600 };

  return function drawWorld(t) {
    const hz = kf(t, hzK), my = kf(t, myK), mr = kf(t, mrK), warm = kf(t, wmK), py = kf(t, pyK), lx = kf(t, lxK), arm = kf(t, armK);
    const mx = 540;
    const moonCol = mix(CV.peach, CV.pale, warm);
    const sway = (i, z, amp = 0.8) => [Math.sin(t * 0.9 + rnd(i) * 6.28) * amp * (0.3 + z), Math.cos(t * 0.7 + rnd(i + 50) * 6.28) * amp * 0.6 * (0.3 + z)];
    const layer = (i, z, fn) => { const [sx, sy] = sway(i, z); ctx.save(); ctx.translate(sx, sy); fn(); ctx.restore(); };

    // L0 sky plate (cools and darkens as the camera tilts up)
    const dark = hz * 0.45;
    const g = ctx.createLinearGradient(0, 0, 0, 1300);
    g.addColorStop(0, mix(CV.sky[0], CV.void, dark));
    g.addColorStop(0.55, mix(CV.sky[1], CV.void, dark));
    g.addColorStop(1, mix(CV.sky[2], CV.void, dark));
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, W + 40, H + 40);
    markProp('sky');

    // stars: small cut dots, slow stepped twinkle
    const ts3 = stepped(t, 3);
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i], vis = lerp(0.25, 1, hz) * s.a * (0.7 + 0.3 * Math.sin(ts3 * 2.1 + i));
      ctx.fillStyle = rgba(CV.pale, vis);
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }

    // L1 moon: one paper disc, inlaid craters, soft backlight (<= 15% warm accent)
    layer(1, 0.1, () => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const gl = ctx.createRadialGradient(mx, my, mr * 0.9, mx, my, mr * 1.6);
      gl.addColorStop(0, rgba(moonCol, 0.22)); gl.addColorStop(1, rgba(moonCol, 0));
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(mx, my, mr * 1.6, 0, TAU); ctx.fill();
      ctx.restore();
      const m = new Path2D(); m.arc(mx, my, mr, 0, TAU);
      sheet(m, moonCol, 0.1, 'nonzero', 0.28);
      ctx.save(); ctx.clip(m);
      ctx.fillStyle = mix(moonCol, CV.ridge[0], 0.3);
      for (const [dx, dy, rr] of CRATERS) { ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, TAU); ctx.fill(); }
      ctx.restore();
      markProp('moon');
    });

    // L2-L4 ridges
    layer(2, 0.25, () => { ctx.save(); ctx.translate(0, hz * DROP.far); sheet(ridgePath(FAR), CV.ridge[0], 0.25); ctx.restore(); markProp('farRidge'); });
    layer(3, 0.4, () => {
      ctx.save(); ctx.translate(0, hz * DROP.mid);
      sheet(ridgePath(MID), CV.ridge[1], 0.4);
      // comparison objects: tiny trees and rooftops, they pop in on their words (eob spring)
      const tp = eob(seg(t, trees8, trees8 + 0.35)), rp = eob(seg(t, roofs8, roofs8 + 0.35));
      if (tp > 0) for (const [x, h] of [[352, 58], [392, 46], [690, 62], [734, 44], [776, 54]]) sheet(tree(x, ridgeY(MID, x) + 4, h * tp), CV.ridge[1], 0.4);
      if (rp > 0) for (const [x, w, h] of [[462, 40, 34], [622, 46, 38]]) sheet(roof(x, ridgeY(MID, x) + 4, w * rp, h * rp), CV.ridge[1], 0.4);
      ctx.restore();
      markProp('midRidge');
    });
    layer(4, 0.55, () => {
      ctx.save(); ctx.translate(0, hz * DROP.near);
      sheet(ridgePath(NEAR), CV.ridge[2], 0.55);
      // near pines, kept away from the walker
      for (const [x, h] of [[96, 118], [152, 92], [905, 104], [962, 130], [1018, 88]]) sheet(tree(x, ridgeY(NEAR, x) + 6, h), CV.ridge[2], 0.55);
      ctx.save(); ctx.translate(236, ridgeY(NEAR, 236) + 6); ctx.scale(1.12, 1.12); walker(0, 0, t, arm, arm); ctx.restore();
      ctx.restore();
      markProp('nearRidge');
    });
    // foreground sheet + tall pines framing the caption band (darker than everything behind it)
    layer(8, 0.7, () => {
      ctx.save(); ctx.translate(0, hz * DROP.fg);
      for (const [x, h] of [[70, 260], [150, 190], [940, 210], [1010, 280]]) sheet(tree(x, ridgeY(FG, x) + 8, h), FG_COL, 0.7);
      sheet(ridgePath(FG), FG_COL, 0.7);
      ctx.restore();
      markProp('fgRidge');
    });

    // L5 hand-held ring card: a moon-sized hole to test the moon against (the "coin")
    if (py > -1090) {
      layer(5, 0.75, () => {
        ctx.save(); ctx.translate(0, py);
        const p = new Path2D();
        p.moveTo(320, 520); p.lineTo(540, 517); p.lineTo(760, 524); p.lineTo(758, 820); p.lineTo(760, 1120); p.lineTo(540, 1123); p.lineTo(322, 1116); p.lineTo(318, 820); p.closePath();
        p.moveTo(540 + 100, 820); p.arc(540, 820, 100, 0, TAU);
        sheet(p, CV.ridge[2], 0.75, 'evenodd', 0.16);
        ctx.restore();
        markProp('ringCard');
      });
    }

    // L5b magnifier: paper lens sliding across the moon (the "atmosphere is a lens" myth)
    if (lx > -450) {
      layer(6, 0.8, () => {
        const ly = 820;
        const h = new Path2D(); h.moveTo(lx + 82, ly + 70); h.lineTo(lx + 104, ly + 92); h.lineTo(lx + 230, ly + 214); h.lineTo(lx + 196, ly + 232); h.closePath();
        sheet(h, CV.lens, 0.8, 'nonzero', 0.2);
        // inside the lens: sky and a 1.2x moon, clipped to the glass (small enough that the disc edge still reads)
        ctx.save();
        const glass = new Path2D(); glass.arc(lx, ly, 118, 0, TAU);
        ctx.clip(glass);
        ctx.fillStyle = mix(CV.sky[1], CV.void, dark); ctx.fillRect(lx - 130, ly - 130, 260, 260);
        const gx = lx + (mx - lx) * 1.2, gy = ly + (my - ly) * 1.2;
        ctx.fillStyle = moonCol; ctx.beginPath(); ctx.arc(gx, gy, mr * 1.2, 0, TAU); ctx.fill();
        ctx.fillStyle = mix(moonCol, CV.ridge[0], 0.3);
        for (const [dx, dy, rr] of CRATERS) { ctx.beginPath(); ctx.arc(gx + dx * mr * 1.2, gy + dy * mr * 1.2, rr * mr * 1.2, 0, TAU); ctx.fill(); }
        ctx.restore();
        const ring = new Path2D(); ring.arc(lx, ly, 136, 0, TAU); ring.moveTo(lx + 118, ly); ring.arc(lx, ly, 118, 0, TAU);
        sheet(ring, CV.lens, 0.8, 'evenodd', 0.22);
        markProp('lens');
      });
    }

    // L7 torn aperture frame (darkest, nearest sheet)
    layer(7, 1.0, () => { sheet(FRAME, CV.void, 1.0, 'evenodd', 0.1); markProp('frame'); });

    // curtain of cardstock: a card sweeping across the near plane (carries lens -> no lens)
    const cp = (t - CURT.a) / CURT.d;
    if (cp >= 0 && cp < 1) {
      const xl = lerp(W, -CURT.w, eio(cp)), c = new Path2D();
      c.moveTo(xl, -40);
      for (let y = -40; y <= H + 40; y += 80) c.lineTo(xl + (rnd(y * 0.3 + 5) - 0.5) * 18, y);
      c.lineTo(xl + CURT.w, H + 40); c.lineTo(xl + CURT.w, -40); c.closePath();
      sheet(c, CV.ridge[2], 1.1, 'nonzero', 0.2);
      markProp('curtain');
    }

    applyPaperGrain(0.10);
  };
}
