// The Kid Who Noticed: staged beats. A paper dollhouse lit by one lamp; a child's lantern (attention) reveals hidden feelings.
// Colour code: anger = rust shards, sadness = teal drops, worry = violet tissue. Every beat is a pure function of absolute t.
import { ctx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, stepped } from './lib.js';
import { L, Le, Wd } from './timing.js';
import { mix, rgba, kf, sorted, sheet, setSS, drawFrame, finish } from './toolkit.js';
import { EM, rectP, circP, ringP, polyP, wallpaper, glow, cone, shards, drops, tissue, rings, fork, plate, clockFace, pictureFrame, lantern, giantHand, gaze } from './house.js';
import { figure, reach } from './figure.js';

export const WIN = { x: 370, y: 658, w: 340, h: 604 };      // the lit window on the facade (9:16, centred on the screen)
export const ZFULL = 1080 / WIN.w;                           // camera zoom at which the window fills the screen
export const WIN_C = [WIN.x + WIN.w / 2, WIN.y + WIN.h / 2];
const ramp = (t, a, b, e = eio) => e(seg(t, a, b));
const q12 = (t) => stepped(t, 12);

export function makeWorld() {
  const l = (i) => L(i), le = (i) => Le(i), w = (word, line, wh = 's') => Wd(word, line, wh);

  // ------------------------------------------------------------------ cast & key times (dining room)
  const LANT = [255, 1196];
  const CAST = {
    child: { x: 150, y: 1365, s: 1.0, flip: false },
    mother: { x: 400, y: 1402, s: 1.25, flip: false },
    father: { x: 720, y: 1410, s: 1.3, flip: true },
    aunt: { x: 940, y: 1395, s: 1.2, flip: true }
  };
  const tDown = w('down', 2), tSet = w('set', 2), tFine = w('fine', 3), tKnew = w('knew', 3), tLaugh = w('laugh', 4);
  const tTold = w('told', 5), tLand = w('sensitive', 6) + 0.35;
  const SPOTS = [[200, 430, 90], [710, 930, 85], [600, 1186, 70], [420, 1090, 90], [840, 420, 100], [930, 1090, 85], [240, 1120, 80]];
  const GAZE_T0 = 0.9, HOP = 0.5;
  const lastSpot = SPOTS[Math.floor((l(1) - GAZE_T0) / HOP) % SPOTS.length];

  // gaze path: hops around the room, then settles on whoever is hiding something
  const gazeState = (t) => {
    if (t < GAZE_T0) return { x: 200, y: 430, r: 90, a: 0, kind: null };
    if (t < l(1)) { const sp = SPOTS[Math.floor((t - GAZE_T0) / HOP) % SPOTS.length]; return { x: sp[0], y: sp[1], r: sp[2], a: ramp(t, GAZE_T0, GAZE_T0 + 0.3), kind: null }; }
    const gx = kf(t, sorted([[l(1), lastSpot[0]], [w('angry', 1) + 0.2, 710], [l(2) + 0.1, 710], [l(2) + 0.7, 600], [l(3), 600], [tFine - 0.3, 410], [l(4), 410], [tLaugh + 0.5, 410], [tLaugh + 0.62, 930], [l(5), 930], [l(5) + 0.9, 255], [tLand + 0.1, 255]]));
    const gy = kf(t, sorted([[l(1), lastSpot[1]], [w('angry', 1) + 0.2, 1069], [l(2) + 0.1, 1069], [l(2) + 0.7, 1186], [l(3), 1186], [tFine - 0.3, 1074], [l(4), 1074], [tLaugh + 0.5, 1074], [tLaugh + 0.62, 1081], [l(5), 1081], [l(5) + 0.9, 1100], [tLand + 0.1, 1100]]));
    const gr = kf(t, sorted([[l(1), lastSpot[2]], [w('angry', 1) + 0.2, 175], [l(2) + 0.1, 175], [l(2) + 0.7, 105], [l(3), 105], [tFine - 0.3, 165], [l(4), 165], [tLaugh + 0.5, 165], [tLaugh + 0.62, 155], [l(5), 155], [l(5) + 0.9, 70], [tLand - 0.1, 70], [tLand + 0.25, 0]]));
    const kind = t < l(2) ? 'anger' : t < l(3) ? 'fork' : t < l(4) ? 'sad' : t < tLaugh + 0.55 ? 'sad' : t < l(5) ? 'worry' : null;
    return { x: gx, y: gy, r: gr, a: 1, kind };
  };

  // ------------------------------------------------------------------ the dining room (full 1080x1920)
  function dining(t) {
    const q = q12(t), flat = ramp(t, tLand, tLand + 0.8), lampK = 1 - 0.55 * flat;
    wallpaper(0, 0, W, 1330, EM.wall, EM.wallPat);
    ctx.fillStyle = '#2A1A14'; ctx.fillRect(0, 1330, W, H - 1330);
    pictureFrame(840, 400, 220, 280); clockFace(200, 430, 90, t); pictureFrame(540, 190, 150, 110, false);
    // pendant lamp
    ctx.fillStyle = '#2A1A14'; ctx.fillRect(536, 0, 8, 300);
    sheet(polyP([[480, 300], [600, 300], [680, 420], [400, 420]]), '#C98B5A', 0.5);

    // figures sit behind the table: standing rigs with the table hiding the legs
    const gs = gazeState(t);
    const fkLift = ramp(t, tSet - 0.1, tDown + 0.05, eo);
    const fx = lerp(650, 610, fkLift), fy = lerp(1105, 1186, fkLift) + (t < tSet - 0.1 ? Math.sin(q * 9) * 2.5 : 0), fr = Math.PI + lerp(0.5, 0, fkLift);
    const grip = [fx - 78 * Math.cos(fr), fy - 78 * Math.sin(fr) - 6];
    const aunt = t > tLaugh && t < l(5);
    const laughJ = aunt ? Math.sin(q * 11) * 0.05 : 0;
    const pose = (c, extra) => ({ t, eye: 0.85, brow: 0.1, head: 0, bA: 1.4, bB: 0.25, ...extra });
    // child
    {
      const c = CAST.child, ang = Math.atan2(gs.y - 973, gs.x - 156) * 0.3, hold = reach(c.x, c.y, c.s, 0, LANT[0] + 10, 1160, 1, -1);
      figure(c.x, c.y, c.s, { t, eye: lerp(1.25, 0.55, flat), brow: lerp(0, -0.5, flat), head: lerp(clamp(ang, -0.4, 0.4), 0.45, flat), aA: hold.aA, aB: hold.aB, bA: 1.35, bB: 0.25 }, {});
    }
    // mother
    {
      const c = CAST.mother, r = reach(c.x, c.y, c.s, 0.02, 480, 1176, 1, -1);
      figure(c.x, c.y, c.s, pose(c, { aA: r.aA, aB: r.aB, lean: 0.02, head: -0.05 }), {});
    }
    // father (the one who is angry but calm on the surface)
    {
      const c = CAST.father, r = reach(c.x, c.y, c.s, 0.04, grip[0], grip[1], -1, -1);
      figure(c.x, c.y, c.s, pose(c, { aA: r.aA, aB: r.aB, lean: 0.04, brow: 0.25, eye: 0.7 }), { flip: true });
    }
    // aunt (laughs half a second late)
    {
      const c = CAST.aunt, r = reach(c.x, c.y, c.s, 0.0, 830, 1176, -1, -1);
      figure(c.x, c.y, c.s, pose(c, { aA: r.aA, aB: r.aB, lean: laughJ, head: aunt ? -0.45 : 0, eye: aunt ? 0.15 : 0.85, brow: aunt ? -0.2 : 0.1 }), { flip: true });
    }
    // lamp light over the people
    cone(540, 420, 280, 900, 800, EM.lamp, 0.26 * lampK);
    glow(540, 430, 430, EM.lamp, 0.32 * lampK);

    // table top, plates, the fork
    sheet(rectP(40, 1195, 1000, 34), EM.wood, 0.5);
    plate(490, 1200, 150); plate(610, 1204, 150); plate(840, 1200, 150);
    fork(fx, fy, fr, 1);

    // the child's lantern + cap + the huge hand
    const capU = kf(t, [[tTold - 0.25, 800], [tLand, 0, eo]]), lit = 1 - 0.85 * ramp(t, tLand, tLand + 0.4);
    lantern(LANT[0], LANT[1], 1.0, { lit });
    if (t > tTold - 0.25) {
      const capP = polyP([[-40, -92], [40, -92], [16, -134], [-16, -134]]);
      ctx.save(); ctx.translate(LANT[0], LANT[1] - capU); sheet(capP, '#4A2E22', 0.7); ctx.restore();
      const lift = -900 * ramp(t, tLand + 0.15, tLand + 0.8);
      if (lift > -899) giantHand(LANT[0], LANT[1] - 134 - capU + 18 + lift);
    }

    // tablecloth (front sheet)
    {
      const p = new Path2D(); p.moveTo(60, 1215); p.lineTo(1020, 1215); p.lineTo(1020, 1420);
      for (let x = 1020; x > 60; x -= 120) p.quadraticCurveTo(x - 60, 1470, x - 120, 1420);
      p.lineTo(60, 1215); p.closePath();
      sheet(p, EM.cloth, 0.6, 'nonzero', 0.15);
      ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(120,90,60,0.16)';
      for (const x of [200, 420, 640, 860]) ctx.fillRect(x, 1215, 26, 260);
      ctx.restore();
    }
    // rings made by the fork when it lands
    rings(610, 1190, t, tDown, EM.anger, 320, 3, 1.3);
    // the child's foreground leaves for depth
    sheet(polyP([[0, 1500], [70, 1560], [150, 1700], [90, 1920], [0, 1920]]), EM.ink, 1.0, 'nonzero', 0.05);
    sheet(polyP([[1080, 1480], [1020, 1580], [960, 1720], [1010, 1920], [1080, 1920]]), EM.ink, 1.0, 'nonzero', 0.05);

    // mother's "I'm fine" slip, peeled to show sadness underneath
    {
      const pop = eob(seg(t, tFine, tFine + 0.25)), peel = ramp(t, tKnew + 0.15, tKnew + 0.65);
      if (pop > 0.02 && peel < 1) {
        if (peel > 0) drops(330, 840, 1.1, t, EM.sad);
        ctx.save(); ctx.translate(330 + peel * 220, 800 - peel * 160); ctx.rotate(peel * 0.9 - 0.05); ctx.scale(pop, pop);
        sheet(new Path2D('M-70 -50 H70 Q84 -50 84 -36 V36 Q84 50 70 50 H20 L-6 82 L-12 50 H-70 Q-84 50 -84 36 V-36 Q-84 -50 -70 -50 Z'), '#F1E6D0', 0.7);
        ctx.strokeStyle = '#0C2036'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(-22, -8, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(22, -8, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 2, 24, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.restore();
      }
    }
    // the late laugh: rings appear half a second after the aunt starts
    rings(930, 1040, t, tLaugh + 0.5, EM.worry, 300, 3, 1.4);

    // the gaze circle (attention) reveals what each person is hiding
    const hid = (x, y, r) => {
      if (gs.kind === 'anger') shards(x, y, r / 90, t, EM.anger);
      else if (gs.kind === 'fork') { shards(x, y, r / 140, t, EM.anger, 8); }
      else if (gs.kind === 'sad') drops(x, y, r / 80, t, EM.sad);
      else if (gs.kind === 'worry') tissue(x, y, r / 70, t, EM.worry, 0.7);
    };
    gaze(gs.x, gs.y, gs.r, LANT[0], LANT[1] - 40, hid, t, gs.a * (1 - ramp(t, tLand + 0.2, tLand + 0.3)));

    // the room goes flat and cool once the lantern is capped
    if (flat > 0) { ctx.fillStyle = rgba(EM.void, 0.5 * flat); ctx.fillRect(0, 0, W, H); }
  }

  // ------------------------------------------------------------------ the facade
  function facade(t, content) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, EM.night[0]); g.addColorStop(1, EM.night[1]);
    ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = rgba(EM.glow, 0.25 + 0.5 * rnd(i + 7)); ctx.beginPath(); ctx.arc(rnd(i * 3.1) * W, rnd(i * 5.7) * 520, 2.5 + rnd(i) * 2, 0, TAU); ctx.fill(); }
    // distant row of houses
    for (const [x, hh, ww] of [[-20, 520, 230], [190, 640, 200], [760, 600, 220], [940, 540, 200]]) {
      sheet(polyP([[x, 1560], [x, 1560 - hh], [x + ww / 2, 1560 - hh - 90], [x + ww, 1560 - hh], [x + ww, 1560]]), mix(EM.deep, EM.night[1], 0.2), 0.3);
      ctx.fillStyle = rgba(EM.lamp, 0.8); ctx.fillRect(x + ww * 0.35, 1560 - hh * 0.55, 34, 44);
    }
    // the house: body, tiled roof, chimney, shutters, door, steps, flower box in the colours of the feelings
    sheet(polyP([[150, 1580], [150, 470], [930, 470], [930, 1580]]), '#1B3A4E', 0.5);
    sheet(rectP(720, 250, 70, 160), EM.deep, 0.4);
    sheet(polyP([[100, 490], [540, 270], [980, 490]]), EM.deep, 0.5);
    ctx.save(); ctx.clip(polyP([[100, 490], [540, 270], [980, 490]])); ctx.fillStyle = 'rgba(244,221,166,0.07)';
    for (let r = 0; r < 7; r++) for (let c = 0; c < 14; c++) { ctx.beginPath(); ctx.arc(110 + c * 64 + (r % 2) * 32, 300 + r * 30, 24, 0, Math.PI); ctx.fill(); }
    ctx.restore();
    for (const [x, y] of [[210, 700], [750, 700], [210, 1010], [750, 1010]]) { sheet(rectP(x, y, 120, 150), mix(EM.void, EM.night[2], 0.25), 0.3); sheet(rectP(x - 22, y, 20, 150), '#1F5A6A', 0.3); sheet(rectP(x + 122, y, 20, 150), '#1F5A6A', 0.3); }
    sheet(rectP(WIN.x - 76, WIN.y - 10, 52, WIN.h + 20), '#1F5A6A', 0.4); sheet(rectP(WIN.x + WIN.w + 24, WIN.y - 10, 52, WIN.h + 20), '#1F5A6A', 0.4);
    sheet(rectP(460, 1290, 160, 290), EM.deep, 0.4); sheet(rectP(490, 1320, 100, 110), mix(EM.lamp, EM.deep, 0.35), 0.3); sheet(rectP(430, 1566, 220, 26), '#2A3B49', 0.4);
    sheet(rectP(WIN.x - 30, WIN.y + WIN.h + 34, WIN.w + 60, 44), EM.wood, 0.4);
    [EM.anger, EM.sad, EM.worry, EM.anger, EM.sad, EM.worry].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(WIN.x - 4 + i * 62, WIN.y + WIN.h + 28, 14, 0, TAU); ctx.fill(); });
    sheet(rectP(1010, 1000, 16, 580), '#0C1A27', 0.6);
    for (const [x1, y1, x2, y2] of [[1018, 1200, 960, 1100], [1018, 1120, 1070, 1030], [1018, 1030, 980, 940]]) { ctx.strokeStyle = '#0C1A27'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    // the lit window with the room inside
    sheet(rectP(WIN.x - 14, WIN.y - 14, WIN.w + 28, WIN.h + 28), '#E8D6B0', 0.5);
    ctx.save(); ctx.beginPath(); ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h); ctx.clip();
    ctx.translate(WIN.x, WIN.y); ctx.scale(WIN.w / W, WIN.h / H); setSS(WIN.w / W);
    content(t);
    setSS(1); ctx.restore();
    sheet(rectP(WIN.x - 24, WIN.y + WIN.h + 10, WIN.w + 48, 22), '#C9B48A', 0.5);
    glow(WIN_C[0], WIN_C[1], 520, EM.lamp, 0.16);
    // lamp post
    sheet(rectP(66, 1010, 14, 570), EM.ink, 0.5); sheet(polyP([[40, 1010], [106, 1010], [92, 960], [54, 960]]), EM.ink, 0.5);
    glow(73, 985, 220, EM.lamp, 0.35);
    // ground
    sheet(rectP(-40, 1560, W + 80, 400), EM.ink, 0.8);
  }

  // ------------------------------------------------------------------ shared pieces
  const layerColors = [EM.anger, EM.sad, EM.worry];
  // translucent coloured sheets carried on the back ("the weather of every place"), local figure units
  const backLayers = (n, t, shake = 0) => () => {
    for (let i = 0; i < Math.min(3, Math.ceil(n)); i++) {
      const k = clamp(n - i), q = q12(t);
      ctx.save(); ctx.translate(-34 - i * 30 + Math.sin(q * 3 + i) * shake, -250 + i * 22); ctx.rotate(-0.12 * (i + 1));
      ctx.fillStyle = rgba(layerColors[i], 0.72 * k); ctx.beginPath(); ctx.roundRect(-34, -110 * k, 76, 220 * k, 18); ctx.fill();
      ctx.restore();
    }
  };
  const darkRoom = (base = '#34495A', pat = '#2B3F4E', floor = 1620) => {
    wallpaper(0, 0, W, floor, base, pat, 110);
    ctx.fillStyle = '#16222D'; ctx.fillRect(0, floor, W, H - floor);
  };

  // ------------------------------------------------------------------ B6 "So you learned to look fine, too." growing up against the doorframe
  function hall(t) {
    const a = l(7);
    darkRoom();
    ctx.fillStyle = '#2A3B49'; ctx.fillRect(0, 1250, W, 370);
    glow(300, 420, 380, '#9FB7C8', 0.16);
    sheet(rectP(740, 180, 70, 1440), EM.wood, 0.5);
    sheet(rectP(60, 300, 300, 400), '#1F2E3B', 0.3);   // dim window
    // family photos, a wall lamp, a coat rack and a runner: the house the child grows up in
    pictureFrame(430, 360, 130, 160); pictureFrame(560, 470, 100, 120, false); pictureFrame(930, 330, 150, 190);
    sheet(rectP(412, 640, 36, 14), '#C98B5A', 0.4); sheet(polyP([[400, 640], [460, 640], [450, 590], [410, 590]]), '#C98B5A', 0.4); glow(430, 620, 260, EM.lamp, 0.16);
    sheet(rectP(940, 560, 10, 1060), EM.wood, 0.5);
    for (const [y, dx, col] of [[620, -40, '#1B3A4E'], [820, 40, '#2B3F5C'], [1020, -40, '#3A2B3E']]) sheet(polyP([[945 + dx, y], [945 + dx + 70, y], [945 + dx + 90, y + 260], [945 + dx - 20, y + 260]]), col, 0.5);
    sheet(polyP([[250, 1630], [880, 1630], [1000, 1920], [130, 1920]]), '#3B2A3C', 0.3);   // runner
    const sK = (tt) => kf(tt, [[a, 0.75], [l(8) - 0.3, 1.45]]);
    for (let k = 0; k < 14; k++) {
      const tk = a + 0.15 + k * 0.18;
      if (t > tk) { ctx.fillStyle = 'rgba(232,214,176,0.8)'; ctx.fillRect(742, 1640 - 405 * sK(tk), k % 4 === 0 ? 56 : 34, 5); }
    }
    figure(560, 1640, sK(t), { t, eye: 0.7, brow: -0.2, head: 0.05, aA: 0.5, aB: 0.3, bA: 1.4, bB: 0.25 }, { mask: ramp(t, a + 0.1, a + 0.9) });
  }

  // ------------------------------------------------------------------ B7 "You cried in the car, over things you couldn't explain."
  const BOKEH = Array.from({ length: 18 }, (_, i) => [rnd(i * 1.3) * (W + 300), 200 + rnd(i * 2.9) * 900, 36 + rnd(i * 4.1) * 80, [EM.lamp, '#E2573F', EM.sad, '#F4DDA6'][i % 4], 12 + rnd(i * 6.2) * 30]);
  function car(t) {
    const a = l(8), q = q12(t);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0A1E2E'); g.addColorStop(1, '#16394F'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const [x0, y, r, col, sp] of BOKEH) { const x = (((x0 - t * sp) % (W + 300)) + (W + 300)) % (W + 300) - 150; ctx.fillStyle = rgba(col, 0.32); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
    for (const tp of [a + 1.0, a + 3.0]) { const u = (t - tp) / 1.3; if (u > 0 && u < 1) glow(lerp(1250, -250, u), 760, 520, '#FFE2A0', 0.35); }
    // rain on the glass
    ctx.strokeStyle = 'rgba(244,221,166,0.3)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = rnd(i * 3.7) * W, y = ((q * 45 + rnd(i * 5.1) * H) % (H + 200)) - 100, len = 40 + rnd(i) * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + len); ctx.stroke(); }
    // seats + the person from behind
    const sh = Math.sin(q * 5) * 5, sy = (q % 2) * 4;
    sheet(new Path2D('M300 1300 L300 860 Q300 800 360 800 L480 800 Q540 800 540 860 L540 1300 Z'), '#14283A', 0.6);
    ctx.fillStyle = EM.ink; ctx.beginPath(); ctx.arc(420 + sh, 900 + sy, 74, 0, TAU); ctx.fill();
    sheet(new Path2D(`M${250 + sh} 1180 Q${250 + sh} 1040 ${420 + sh} 1020 Q${590 + sh} 1040 ${590 + sh} 1180 Z`), EM.ink, 0.5);
    sheet(new Path2D('M700 1300 L700 880 Q700 820 760 820 L860 820 Q920 820 920 880 L920 1300 Z'), '#14283A', 0.6);
    // pillars, roof liner, dashboard
    sheet(polyP([[0, 0], [190, 0], [100, 1480], [0, 1480]]), EM.ink, 0.9); sheet(polyP([[1080, 0], [900, 0], [990, 1480], [1080, 1480]]), EM.ink, 0.9);
    sheet(polyP([[0, 0], [1080, 0], [1080, 150], [0, 230]]), EM.ink, 0.9);
    sheet(polyP([[0, 1470], [540, 1410], [1080, 1470], [1080, 1920], [0, 1920]]), '#0C1A27', 0.9);
    ctx.fillStyle = rgba(EM.lamp, 0.85); for (const [x, y] of [[360, 1540], [420, 1530], [480, 1540]]) { ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); }
    glow(420, 1540, 220, EM.lamp, 0.18);
    // steering wheel
    ctx.save(); ctx.translate(420, 1610); ctx.scale(1, 0.4); sheet(ringP(0, 0, 250, 214), '#1B2C3B', 0.7); ctx.restore();
    // the mask is on the passenger side
    ctx.save(); ctx.translate(800, 1400); ctx.rotate(-0.4);
    sheet(new Path2D('M-44 0 a44 56 0 1 0 88 0 a44 56 0 1 0 -88 0'), '#E8D6B0', 0.6);
    ctx.strokeStyle = '#0C2036'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-14, -8, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(14, -8, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 8, 22, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
    // tears fall in front of the dash
    drops(430, 1250, 1.3, t, EM.sad);
    // wipers
    ctx.strokeStyle = EM.ink; ctx.lineWidth = 12; for (const px of [330, 700]) { const an = -1.15 + 0.9 * Math.abs(Math.sin(q * 0.55)); ctx.beginPath(); ctx.moveTo(px, 1440); ctx.lineTo(px + Math.cos(an) * 560, 1440 + Math.sin(an) * 560); ctx.stroke(); }
  }

  // ------------------------------------------------------------------ B8 "a tense room doesn't stay in the room. It moves into you."
  const tMoves = w('moves', 10);
  function tense(t) {
    const q = q12(t), a = l(9);
    // hallway (cool) and the tense room (rust)
    wallpaper(620, 0, 460, 1620, '#34495A', '#2B3F4E', 110);
    wallpaper(0, 0, 640, 1620, '#6E2A22', '#8A3A2E', 96);
    ctx.fillStyle = '#16222D'; ctx.fillRect(620, 1620, 460, H - 1620); ctx.fillStyle = '#3A1713'; ctx.fillRect(0, 1620, 640, H - 1620);
    sheet(rectP(620, 160, 40, 1460), EM.wood, 0.7);
    glow(300, 1000, 520, EM.anger, 0.22 + 0.06 * Math.sin(q * 3));
    // two people arguing
    figure(170, 1560, 0.95, { t, eye: 1, brow: 1, head: 0.1 * Math.sin(q * 5), aA: -0.9 + 0.7 * Math.sin(q * 6), aB: 0.3, bA: -0.6 + 0.5 * Math.sin(q * 5 + 2), bB: 0.3 }, {});
    figure(470, 1560, 0.95, { t, eye: 1, brow: 1, head: -0.1 * Math.sin(q * 5), aA: -0.9 + 0.7 * Math.sin(q * 6 + 1.5), aB: 0.3, bA: -0.6 + 0.5 * Math.sin(q * 5 + 4), bB: 0.3 }, { flip: true });
    shards(320, 1180, 0.8, t, EM.anger, 9);
    // the stream into the adult's chest after "It moves into you"
    const absorb = clamp((t - tMoves) / 1.6);
    const chest = (cx, cy) => { shards(cx, cy, 0.42, t, EM.anger, Math.max(0, Math.round(10 * absorb))); };
    figure(860, 1560, 1.5, { t, eye: lerp(0.9, 0.5, absorb), brow: lerp(0, 0.7, absorb), head: lerp(0, 0.35, absorb), lean: lerp(0, -0.1, absorb), aA: 1.3, aB: 0.3, bA: 1.4, bB: 0.3 }, { flip: true, chest });
    if (t > tMoves - 0.2) for (let i = 0; i < 26; i++) {
      const u = (((t - tMoves) * 0.7 + rnd(i) * 1.2) % 1.2) / 1.2; if (u < 0) continue;
      const px = lerp(560, 838, eo(u)), py = lerp(1000, 1107, u) - Math.sin(u * Math.PI) * 140 * (0.5 + rnd(i + 3));
      ctx.fillStyle = rgba(EM.anger, 1 - u * 0.5); ctx.beginPath(); ctx.moveTo(px - 12, py + 8); ctx.lineTo(px + 4, py - 14 * (0.6 + rnd(i))); ctx.lineTo(px + 12, py + 8); ctx.closePath(); ctx.fill();
    }
  }

  // ------------------------------------------------------------------ B9 "For years, you carried the weather of every place you walked into." (a cut is fine here)
  function corridor(t) {
    const a = l(11), sp = 380, sc = (t - a) * sp;
    wallpaper(-((sc * 0.5) % 192), 0, W + 400, 1620, '#34495A', '#2B3F4E', 96);
    ctx.fillStyle = '#16222D'; ctx.fillRect(0, 1620, W, H - 1620); ctx.fillStyle = '#2A3B49'; ctx.fillRect(0, 1300, W, 320);
    glow(540, 260, 520, '#9FB7C8', 0.12);
    const doors = [0, 1, 2].map((i) => ({ x: 620 + 620 * i - sc, col: layerColors[i], ti: (80 + 620 * i) / sp }));
    let absorbed = 0;
    for (const d of doors) {
      sheet(rectP(d.x - 100, 560, 200, 1060), EM.wood, 0.6); sheet(rectP(d.x - 84, 580, 168, 1040), mix(d.col, '#16222D', 0.55), 0.3);
      glow(d.x, 1100, 300, d.col, 0.28);
      const ta = a + d.ti - 0.7, tb = a + d.ti + 0.35;   // cloud leaves the door, lands on the back
      const u = clamp((t - ta) / (tb - ta));
      if (u > 0 && u < 1) tissue(lerp(d.x, 470, eio(u)), lerp(1050, 1180, eio(u)) - Math.sin(u * Math.PI) * 120, 1.5, t, d.col, 0.6);
      absorbed += ramp(t, tb - 0.1, tb + 0.4);
    }
    const walkPh = sc * 0.045;
    figure(580, 1600, 1.35, { t, eye: lerp(0.9, 0.55, absorbed / 3), brow: lerp(0, 0.6, absorbed / 3), head: lerp(0, 0.35, absorbed / 3), lean: lerp(0, 0.16, absorbed / 3), walk: walkPh, aA: 1.3 - 0.45 * Math.sin(walkPh), aB: 0.3 + 0.25 * Math.max(0, Math.sin(walkPh)), bA: 1.3 + 0.45 * Math.sin(walkPh), bB: 0.3 + 0.25 * Math.max(0, -Math.sin(walkPh)) }, { back: backLayers(absorbed, t, 2) });
  }

  // ------------------------------------------------------------------ B10 "That was never weakness. That was attention."
  const tAtt = w('attention', 13);
  function relit(t) {
    const a = l(12), q = q12(t), lit = ramp(t, tAtt, tAtt + 0.7), bloom = ramp(t, tAtt + 0.25, tAtt + 1.7, eob);
    darkRoom('#2B3F4E', '#243643');
    const FX = 420, FY = 1500, FS = 1.45, belt = [FX + 40, FY - 170 * FS];
    // petals of attention: the carried layers open into a rosette around the lantern
    glow(belt[0], belt[1] - 40, 520 * (0.3 + 0.7 * lit), EM.lamp, 0.35 * lit);
    if (bloom > 0.01) for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * TAU + (t - tAtt) * 0.05, len = 230 * bloom;
      ctx.save(); ctx.translate(belt[0], belt[1] - 40); ctx.rotate(ang);
      ctx.fillStyle = rgba(layerColors[k % 3], 0.6); ctx.beginPath(); ctx.moveTo(30, 0); ctx.bezierCurveTo(len * 0.4, -60 * bloom, len * 0.8, -40 * bloom, len, 0); ctx.bezierCurveTo(len * 0.8, 40 * bloom, len * 0.4, 60 * bloom, 30, 0); ctx.fill();
      ctx.restore();
    }
    const carry = 1 - bloom;   // the layers leave the back as the rosette opens
    figure(FX, FY, FS, { t, eye: lerp(0.5, 1.05, lit), brow: lerp(0.5, -0.1, lit), head: lerp(0.32, -0.15, lit), lean: lerp(0.16, 0, lit), aA: lerp(1.4, 1.1, lit), aB: 0.3, bA: 1.4, bB: 0.3 }, { back: backLayers(3 * carry, t, 2 * carry) });
    // the old capped lantern at the belt; the cap lifts off on "attention"
    lantern(belt[0], belt[1], 0.75, { lit });
    const cu = ramp(t, tAtt - 0.1, tAtt + 0.6, eo);
    if (cu < 0.98) { ctx.save(); ctx.globalAlpha = 1 - cu; ctx.translate(belt[0] + 120 * cu, belt[1] - 520 * cu); ctx.rotate(0.6 * cu); sheet(polyP([[-30, -69], [30, -69], [12, -100], [-12, -100]]), '#4A2E22', 0.7); ctx.restore(); }
    if (lit > 0.4) gaze(belt[0], belt[1] - 40, 90 * lit, belt[0], belt[1], null, t, 0.0001);
  }

  // ------------------------------------------------------------------ B11 "And nobody showed you how to put it down." the manual with blank pages
  function manual(t) {
    const a = l(14), q = q12(t);
    ctx.fillStyle = '#2A1A14'; ctx.fillRect(0, 0, W, H);
    glow(540, 960, 760, EM.lamp, 0.3);
    sheet(rectP(150, 500, 780, 920), '#5A3626', 0.9);
    sheet(rectP(190, 530, 350, 860), '#E8D6B0', 0.5); sheet(rectP(540, 530, 350, 860), '#EFE2C2', 0.5);
    ctx.fillStyle = 'rgba(90,60,40,0.25)'; ctx.fillRect(536, 530, 8, 860);
    ctx.fillStyle = 'rgba(90,60,40,0.22)'; for (let k = 0; k < 7; k++) { ctx.fillRect(190, 1392 + k * 3, 350, 1.5); ctx.fillRect(540, 1392 + k * 3, 350, 1.5); }   // page edges
    sheet(rectP(512, 1360, 16, 120), EM.anger, 0.4);   // a ribbon marker
    // pages turn, every one blank
    const per = 0.55, k = Math.floor((t - a - 0.3) / per), ph = ((t - a - 0.3) - k * per) / 0.35;
    if (k >= 0 && ph < 1) {
      const th = eio(clamp(ph)) * Math.PI, wd = 350 * Math.cos(th);
      ctx.save(); ctx.globalAlpha = 1; sheet(rectP(wd >= 0 ? 540 : 540 + wd, 530, Math.abs(wd), 860), '#F6EBCF', 0.8); ctx.restore();
    }
    // hands from the edges and the head's shadow
    sheet(new Path2D('M0 1380 Q140 1280 300 1330 L320 1470 L0 1500 Z'), EM.ink, 0.9);
    sheet(new Path2D('M1080 1380 Q940 1280 780 1330 L760 1470 L1080 1500 Z'), EM.ink, 0.9);
    ctx.fillStyle = 'rgba(5,14,26,0.4)'; ctx.beginPath(); ctx.arc(540, 160, 260, 0, TAU); ctx.fill();
  }

  // ------------------------------------------------------------------ B12 "But think about the last time it got too loud inside you."
  const tLoud0 = l(15), tLoud1 = le(15);
  function loud(t) {
    const q = q12(t), calm = ramp(t, tLoud0 + 1.5, tLoud1);
    wallpaper(0, 0, W, 1620, '#34495A', '#2B3F4E', 110); ctx.fillStyle = '#16222D'; ctx.fillRect(0, 1620, W, H - 1620);
    glow(540, 420, 520, EM.lamp, 0.18);
    const chest = (cx, cy) => { shards(cx - 6, cy - 6, 0.3, t, EM.anger, 6); drops(cx + 6, cy, 0.4, t, EM.sad, 4); tissue(cx, cy + 6, 0.3, t, EM.worry, 0.6); };
    const ear = reach(500, 1560, 1.6, 0, 520, 880, 1, -1);
    const f = figure(500, 1560, 1.6, { t, eye: lerp(0.35, 0.7, calm), brow: lerp(0.9, 0.2, calm), head: lerp(0.25, 0.05, calm), aA: ear.aA, aB: ear.aB, bA: ear.aA * 0.8, bB: ear.aB, lean: Math.sin(q * 9) * 0.02 * (1 - calm) }, { chest });
    const cc = [500 + 8 * 1.6, 1560 - 262 * 1.6];
    rings(cc[0], cc[1], t, tLoud0 + 0.2, EM.anger, 300, 3, 0.9); rings(cc[0], cc[1], t, tLoud0 + 0.7, EM.worry, 300, 3, 0.9);
    rings(f.head[0], f.head[1], t, tLoud0 + 0.4, EM.sad, 260, 3, 1.0);
    // jittery noise lines around the head
    ctx.strokeStyle = rgba(EM.glow, 0.7 * (1 - calm)); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + (q % 3) * 0.12, r0 = 120, r1 = 150 + 40 * rnd(i + q); ctx.beginPath(); ctx.moveTo(f.head[0] + Math.cos(an) * r0, f.head[1] + Math.sin(an) * r0); ctx.lineTo(f.head[0] + Math.cos(an) * r1, f.head[1] + Math.sin(an) * r1); ctx.stroke(); }
  }

  // ------------------------------------------------------------------ B13 "Maybe you sat alone until it passed."
  function sitAlone(t) {
    const q = q12(t), a = l(16);
    wallpaper(0, 0, W, 1500, '#2B3F4E', '#243643', 110); ctx.fillStyle = '#16222D'; ctx.fillRect(0, 1500, W, H - 1500);
    sheet(rectP(560, 260, 340, 460), '#0F2230', 0.3); ctx.fillStyle = rgba('#CFE0FA', 0.9); ctx.beginPath(); ctx.arc(700, 420, 54, 0, TAU); ctx.fill();   // moon in the window
    glow(180, 1120, 520, EM.lamp, 0.32);
    sheet(rectP(166, 1100, 12, 420), EM.ink, 0.4); sheet(polyP([[120, 1100], [226, 1100], [200, 1020], [146, 1020]]), '#C98B5A', 0.4);
    const sway = Math.sin(q * 0.5) * 0.012;
    figure(560, 1590, 1.5, { t, eye: 0.55, brow: -0.1, head: 0.38, lean: 0.05 + sway, aA: 1.1, aB: 0.5, bA: 1.0, bB: 0.4 }, {});
    // the carried colours lift away like dust
    for (let i = 0; i < 16; i++) {
      const u = (((t - a) * 0.22 + rnd(i) * 1.5) % 1.5) / 1.5, px = 520 + Math.cos(i * 2.3) * 140 + Math.sin(q * 0.5 + i) * 20, py = 1250 - u * 900;
      ctx.fillStyle = rgba(layerColors[i % 3], 0.55 * (1 - u)); ctx.beginPath(); ctx.arc(px, py, 14 + rnd(i + 5) * 16, 0, TAU); ctx.fill();
    }
    sheet(rectP(0, 1330, W, 700), '#101C27', 0.9);   // the step the figure sits behind
  }

  // ------------------------------------------------------------------ B14 "Maybe you slept it off."
  function sleep(t) {
    const q = q12(t), a = l(17), br = Math.sin(q * 0.45) * 5;
    wallpaper(0, 0, W, 1500, '#243643', '#1D2E3B', 110); ctx.fillStyle = '#101C27'; ctx.fillRect(0, 1500, W, H - 1500);
    sheet(rectP(110, 260, 400, 520), '#0F2230', 0.3); ctx.fillStyle = '#CFE0FA'; ctx.beginPath(); ctx.arc(310, 480, 110, 0, TAU); ctx.fill(); glow(310, 480, 380, '#CFE0FA', 0.16);
    for (let i = 0; i < 14; i++) { ctx.fillStyle = rgba('#CFE0FA', 0.6); ctx.beginPath(); ctx.arc(130 + rnd(i * 3.1) * 360, 290 + rnd(i * 7.7) * 440, 3, 0, TAU); ctx.fill(); }
    glow(930, 1380, 300, EM.lamp, 0.22);
    sheet(rectP(60, 1340, 960, 190), '#34495A', 0.7); sheet(rectP(30, 1150, 60, 380), EM.wood, 0.6); sheet(rectP(110, 1290, 220, 70), '#E8D6B0', 0.5);
    ctx.save(); ctx.translate(950, 1330); ctx.rotate(-Math.PI / 2); figure(0, 0, 1.55, { t, eye: 0.08, brow: -0.2, head: 0.05, aA: 1.45, aB: 0.1, bA: 1.45, bB: 0.1 }, {}); ctx.restore();
    // the carried colours become a patchwork blanket
    const cols = [EM.anger, EM.sad, EM.worry, EM.lamp, EM.sad, EM.anger];
    for (let i = 0; i < 6; i++) { ctx.fillStyle = rgba(cols[i], 0.78); ctx.beginPath(); ctx.roundRect(380 + i * 100, 1215 + br - (i % 2) * 6, 98, 175 - br, 14); ctx.fill(); }
    for (let i = 0; i < 4; i++) { const u = (((t - a) * 0.3 + i * 0.25) % 1), zx = 250 + u * 120, zy = 1150 - u * 320; ctx.fillStyle = rgba('#CFE0FA', 0.6 * (1 - u)); ctx.beginPath(); ctx.arc(zx, zy, 12 + i * 5, 0, TAU); ctx.fill(); }
  }

  // ------------------------------------------------------------------ B15 "Maybe you turned a song up."
  function song(t) {
    const q = q12(t), a = l(18), tt = t - a;
    wallpaper(0, 0, W, 1500, '#2B3F4E', '#243643', 110); ctx.fillStyle = '#101C27'; ctx.fillRect(0, 1500, W, H - 1500);
    glow(700, 960, 640, EM.lamp, 0.22);
    // a big vinyl record leaning on the wall: the disc again
    const rx = 700, ry = 960;
    sheet(circP(rx, ry, 250), '#0F1A24', 0.7);
    for (let i = 0; i < 9; i++) { ctx.strokeStyle = rgba('#CFE0FA', 0.12); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rx, ry, 110 + i * 15, 0, TAU); ctx.stroke(); }
    const rot = q * 1.4;
    ctx.fillStyle = rgba('#CFE0FA', 0.22); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, 245, rot, rot + 0.35); ctx.closePath(); ctx.fill();
    sheet(circP(rx, ry, 92), EM.lamp, 0.5); ctx.fillStyle = '#4A2E22'; ctx.beginPath(); ctx.arc(rx + Math.cos(rot) * 50, ry + Math.sin(rot) * 50, 10, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(rx, ry, 12, 0, TAU); ctx.fill();
    // sound rings take the colours away
    for (let i = 0; i < 3; i++) rings(rx, ry, t, a + i * 0.4, layerColors[i], 520, 3, 1.5);
    for (let i = 0; i < 6; i++) { const u = (((tt) * 0.35 + i / 6) % 1), nx = rx - 240 - u * 160 + Math.sin(q * 0.6 + i) * 24, ny = ry - 60 - u * 480 + i * 40; ctx.fillStyle = rgba(EM.glow, 0.75 * (1 - u)); ctx.beginPath(); ctx.arc(nx, ny, 16, 0, TAU); ctx.fill(); ctx.fillRect(nx + 13, ny - 52, 5, 54); ctx.beginPath(); ctx.moveTo(nx + 18, ny - 52); ctx.quadraticCurveTo(nx + 46, ny - 40, nx + 28, ny - 18); ctx.lineTo(nx + 18, ny - 30); ctx.fill(); }
    figure(250, 1590, 1.5, { t, eye: lerp(0.4, 0.9, ramp(t, a, a + 1.5)), brow: -0.1, head: lerp(0.2, -0.1, ramp(t, a, a + 1.5)) + Math.sin(q * 1.2) * 0.04, lean: Math.sin(q * 1.2) * 0.03, aA: 1.0, aB: 0.5, bA: 1.0, bB: 0.4 }, { phones: true });
    sheet(rectP(0, 1350, W, 700), '#101C27', 0.9);
  }

  // ------------------------------------------------------------------ B16 "Nobody showed you that, either. You found it yourself." (a row of windows, a cut is fine)
  const WROW = 6;
  function miniWindow(i, t, lit) {
    // drawn in a 240 x 300 box
    ctx.fillStyle = mix('#0F2230', '#7A5232', lit * 0.8); ctx.fillRect(0, 0, 240, 300);
    const q = q12(t);
    if (lit < 0.05) return;
    ctx.save(); ctx.globalAlpha = lit;
    const fs = 0.42, fx = 120, fy = 296;
    if (i === 0) { sheet(rectP(40, 230, 160, 14), EM.wood, 0.3); figure(fx, fy, fs, { t, eye: 0.7, head: 0.35, aA: 1.2, aB: 0.6 }, {}); sheet(rectP(98, 190, 48, 34), '#E8D6B0', 0.3); }
    if (i === 1) { figure(70, fy, fs, { t, eye: 0.9, head: 0.1, aA: 0.5 + 0.4 * Math.sin(q * 3), aB: 0.4 }, {}); sheet(rectP(120, 200, 90, 60), '#4A2E22', 0.3); for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(244,221,166,0.5)'; ctx.beginPath(); ctx.arc(150 + k * 14, 190 - ((q * 6 + k * 20) % 60), 8, 0, TAU); ctx.fill(); } }
    if (i === 2) { sheet(polyP([[140, 270], [160, 130], [180, 270]]), EM.wood, 0.3); sheet(rectP(125, 130, 80, 70), '#F1E6D0', 0.3); ctx.fillStyle = EM.sad; ctx.fillRect(135, 150, 30, 20); figure(80, fy, fs, { t, eye: 0.8, head: 0.05, aA: -0.4 + 0.3 * Math.sin(q * 2.5), aB: 0.2 }, {}); }
    if (i === 3) { figure(90, fy, fs, { t, eye: 1.1, head: -0.5, aA: -0.9, aB: 0.2 }, {}); ctx.save(); ctx.translate(120, 120); ctx.rotate(-0.7); sheet(rectP(0, -8, 110, 16), '#C98B5A', 0.3); ctx.restore(); ctx.fillStyle = 'rgba(244,221,166,0.9)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(30 + rnd(k) * 180, 20 + rnd(k + 9) * 80, 2.5, 0, TAU); ctx.fill(); } }
    if (i === 4) { figure(120 + Math.sin(q * 0.7) * 14, fy, fs, { t, eye: 0.9, head: Math.sin(q * 1.5) * 0.15, aA: -0.9 + 0.8 * Math.sin(q * 2), aB: 0.4, bA: -0.6 + 0.8 * Math.sin(q * 2 + 2), bB: 0.4, walk: q * 0.8 }, {}); }
    if (i === 5) { figure(70, fy, fs, { t, eye: 0.7, head: 0.2, aA: 0.9, aB: 0.2 }, {}); sheet(rectP(140, 230, 50, 40), '#C98B5A', 0.3); ctx.fillStyle = '#5C8A5A'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(165 + (k - 1.5) * 14, 215, 8, 24, (k - 1.5) * 0.35, 0, TAU); ctx.fill(); } }
    ctx.restore();
    glow(120, 60, 220, EM.lamp, 0.25 * lit);
  }
  function row(t) {
    const a = l(19), sc = lerp(0, 1500, ramp(t, a, l(20)));
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, EM.night[0]); g.addColorStop(1, EM.night[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { ctx.fillStyle = rgba(EM.glow, 0.2 + 0.5 * rnd(i + 7)); ctx.beginPath(); ctx.arc(rnd(i * 3.1) * W, rnd(i * 5.7) * 700, 2.5, 0, TAU); ctx.fill(); }
    for (let i = 0; i < WROW; i++) {
      const hx = 40 + i * 430 - sc, top = 700 + (i % 2) * 70;
      sheet(polyP([[hx, 1600], [hx, top], [hx + 200, top - 120], [hx + 400, top], [hx + 400, 1600]]), mix('#1B3A4E', EM.deep, (i % 3) * 0.2), 0.5);
      const lit = ramp(t, a + 0.3 + i * 0.45, a + 0.8 + i * 0.45);
      sheet(rectP(hx + 60 - 12, top + 70 - 12, 304, 374), '#E8D6B0', 0.4);
      ctx.save(); ctx.beginPath(); ctx.rect(hx + 60, top + 70, 280, 350); ctx.clip(); ctx.translate(hx + 60, top + 70); ctx.scale(280 / 240, 350 / 300); setSS(0.55); miniWindow(i, t, lit); setSS(1); ctx.restore();
      glow(hx + 200, top + 245, 360, EM.lamp, 0.2 * lit);
      sheet(rectP(hx + 150, 1380, 100, 220), EM.deep, 0.4);
    }
    sheet(rectP(-40, 1600, W + 80, 400), EM.ink, 0.8);
  }

  // ------------------------------------------------------------------ B17 "What was yours?" the last window is empty, the warm circle comes to it
  const tCircle = l(20) - 0.6;
  function emptyRoom(t) {
    const lit = ramp(t, tCircle + 1.9, tCircle + 3.0);
    wallpaper(0, 0, W, 1500, mix('#2B3F4E', EM.wall, lit * 0.7), mix('#243643', EM.wallPat, lit * 0.7), 110);
    ctx.fillStyle = '#16222D'; ctx.fillRect(0, 1500, W, H - 1500);
    sheet(rectP(560, 1080, 300, 30), EM.wood, 0.4); sheet(rectP(690, 1110, 40, 390), EM.wood, 0.4);   // a small table
    sheet(rectP(150, 1180, 240, 40), EM.wood, 0.4); sheet(rectP(150, 960, 36, 260), EM.wood, 0.4); sheet(rectP(150, 960, 200, 36), EM.wood, 0.4); sheet(rectP(160, 1220, 24, 280), EM.wood, 0.4); sheet(rectP(346, 1220, 24, 280), EM.wood, 0.4);   // an empty chair
    sheet(polyP([[640, 1080], [780, 1080], [820, 930], [600, 930]]), mix('#4A3A30', '#C98B5A', lit), 0.4);   // the lamp shade, still dark
    glow(710, 1000, 520 * lit, EM.lamp, 0.55 * lit); cone(710, 1070, 160, 700, 700, EM.lamp, 0.25 * lit);
    const u = ramp(t, tCircle, tCircle + 2.0), gx = lerp(-260, 710, u), gy = lerp(900, 1010, u), ga = 1 - ramp(t, tCircle + 2.4, tCircle + 3.4);
    gaze(gx, gy, 130, gx - 300, gy, null, t, ga);
  }
  const lastWindow = (t) => facade(t, emptyRoom);
  const loudWindow = (t) => facade(t, loud);

  // ------------------------------------------------------------------ beats
  const b0 = (t) => facade(t, dining);
  const BEATS = [
    [0, b0], [l(1), dining], [l(2), dining], [l(3), dining], [l(4), dining], [l(5), dining],
    [l(7), hall], [l(8), car], [l(9), tense], [l(11), corridor], [l(12), relit], [l(14), manual], [l(15), loudWindow],
    [l(16), sitAlone], [l(17), sleep], [l(18), song], [l(19), row], [l(20), lastWindow]
  ];
  // debug: a gallery of poses to check joints (open with ?gallery=1)
  const GALLERY = typeof location !== 'undefined' && location.search.includes('gallery');
  function gallery() {
    ctx.fillStyle = '#9FB7C8'; ctx.fillRect(0, 0, W, H);
    const rows = [
      [[0, 0], { aA: 1.45, aB: 0.15, bA: 1.45, bB: 0.15 }], [[0, 0], { aA: 0.1, aB: 0.5, bA: 0.4, bB: 0.8 }], [[0, 0], { aA: -0.9, aB: 0.9, bA: -1.4, bB: 1.2 }],
      [[0, 0], { aA: 1.0, aB: -1.4, bA: 1.0, bB: 0.2 }], [[0, 0], { aA: -1.55, aB: 0.2, bA: -1.5, bB: 0.2 }]
    ];
    rows.forEach(([_, pose], i) => figure(110 + i * 215, 560, 0.62, { ...pose, t: 0 }, {}));
    for (let i = 0; i < 5; i++) { const ph = i * 1.256; figure(110 + i * 215, 1090, 0.62, { walk: ph, aA: 1.3 - 0.5 * Math.sin(ph), aB: 0.35, bA: 1.3 + 0.5 * Math.sin(ph), bB: 0.35, t: 0 }, {}); }
    const r = reach(160, 1700, 0.9, 0, 220, 1380, 1, -1); figure(160, 1700, 0.9, { aA: r.aA, aB: r.aB, bA: 1.2, bB: 0.2 }, {});
    const r2 = reach(500, 1700, 0.9, 0, 520, 1330, 1, -1); figure(500, 1700, 0.9, { aA: r2.aA, aB: r2.aB, bA: r2.aA, bB: r2.aB }, {});
    const r3 = reach(850, 1700, 0.9, 0, 960, 1450, 1, -1); figure(850, 1700, 0.9, { aA: r3.aA, aB: r3.aB, bA: 1.2, bB: 0.2 }, {});
  }
  function world(t) {
    if (GALLERY) { gallery(); return; }
    let i = BEATS.length - 1;
    while (i > 0 && BEATS[i][0] > t) i--;
    BEATS[i][1](t);
  }
  const overlay = () => { drawFrame(); finish(); };
  return { world, overlay, gazeState, CAST, LANT, tAtt, tCircle };
}
