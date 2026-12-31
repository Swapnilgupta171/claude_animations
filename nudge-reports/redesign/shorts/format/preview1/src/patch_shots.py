"""Preview-only edits on top of the storyboard's shots.js (run after copying a fresh one)."""
from pathlib import Path
p = Path(__file__).parent/'shots.js'; t = p.read_text(encoding='utf8')
def sub(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:60]); t = t.replace(a, b)
def cut(a, z, b):
    global t
    i = t.index(a); j = t.index(z, i); t = t[:i]+b+t[j:]
# s13: neutral clipboard
sub("text('THE PLAN', 0, -84, 36, C.ink); text('look', 0, -14, 54, C.red, { font: 'Body', weight: 800 }); text('casual', 0, 44, 54, C.red, { font: 'Body', weight: 800 });", "text('SHHH', 0, -6, 66, C.red);")
# s11: the founder is a real person, so the chair is turned away: only sleeves and hands, cutting film over the chair back
cut("  P('M330,1000 C300,520", "  P('M-20,980 H1100 V1066", r"""  const busy = t > still, e = busy ? outBack((t - still) / .3, 1.3) : 0, sl = (Math.max(0, t - still) * 90) % 144, BL = '#2A4A6E', spin = busy ? sin((t - still) * 8) * 1.2 : sin(t * 2.2) * 2;
  at(0, 0, 1, 0, () => {
    const lx = lerp(236, 214, e), ly = lerp(690, 452, e), rx = lerp(964, 930, e), ry = lerp(690, 470, e) + (busy ? 0 : sin(t * 5) * 6);
    if (e > 0) { ctx.save(); const c = new Path2D(); c.rect(190, 300, 600, 300); ctx.clip(c); h.strip(500 + sl - 72, 440, 7, 128, 7 - Math.floor(Math.max(0, t - still) * 90 / 144), -1.2); ctx.restore(); }
    limb(400, 800, 250, 800, lx, ly + 40, 92, BL, 10); limb(800, 800, 950, 800, rx, ry + 40, 92, BL, 10);
    if (e > 0) scissors(812, 470, .72, -64, 4 + 22 * sn, C.yellow);
    if (e <= 0) at(lx, ly - 30, 1, -8 + sin(t * 3) * 4, () => { R(-40, -96, 80, 92, 10, '#FFF9EC', 9); L('M40,-78 q38,10 0,52', 9); for (let i = 0; i < 2; i++) L(`M${-14 + i * 28},-112 q${10 * sin(t * 4 + i)},-22 0,-44`, 6, C.cream); });
    hand(lx, ly, C.skin[2], -10, -1, 'mitt', 1.6); hand(rx - (busy ? 14 : 0), ry, C.skin[2], busy ? -50 : 12, 1, 'mitt', 1.6);
  });
  at(600, 1000, 1, spin, () => { P('M-270,0 C-300,-420 -250,-520 0,-524 C250,-520 300,-420 270,0Z', C.brown, 12); const p = P('M-214,-10 C-236,-380 -196,-456 0,-460 C196,-456 236,-380 214,-10Z', '#8A4B22', 8); clip(p, () => dots(-230, -470, 470, 480, 20, C.brownD, (u, v) => u * .8 + v * .5 - .45));
    for (const [x, y] of [[-110, -350], [0, -366], [110, -350], [-120, -220], [0, -232], [120, -220]]) { E(x, y, 13, 13, C.brownD, 6); L(`M${x - 30},${y - 26} L${x - 12},${y - 10} M${x + 30},${y - 26} L${x + 12},${y - 10}`, 5, C.brownD); } });
""")
cut("  const e = busy ? outBack((t - still) / .3, 1.3) : 0, sl", "  at(196, busy ? 780", "")
sub("at(196, busy ? 780 : 930, 1, -3,", "at(560, 934, 1, -2 + bump11(t, still) * 5,")
t = t.replace("const SH = { cue: {} };", "const SH = { cue: {} }, bump11 = (t, a) => t > a && t < a + .3 ? sin((t - a) / .3 * Math.PI) : 0;", 1)
p.write_text(t, encoding='utf8')
