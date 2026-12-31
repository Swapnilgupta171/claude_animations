"""Exploration: label pose components and write coloured debug overlays to work/explore/."""
import sys, json, time
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from cc import label, fill_holes, dilate, erode, bbox

GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
OUT = Path(__file__).parents[1] / 'work' / 'explore'; OUT.mkdir(parents=True, exist_ok=True)


def load(p):
    a = np.asarray(Image.open(p).convert('RGBA')).astype(np.int16)
    lum = a[..., :3].mean(-1); al = a[..., 3]
    return a, lum, al


ma, mlum, mal = load(GEN / 'A-master' / 'master.png')
mdark = (mal > 128) & (mlum < 90)
names = ['master'] + [p.stem for p in sorted((GEN / 'B-poses').glob('*.png'))]
rng = np.random.default_rng(1)
for nm in names:
    t = time.time()
    a, lum, al = load(GEN / 'A-master' / 'master.png' if nm == 'master' else GEN / 'B-poses' / f'{nm}.png')
    dark = (al > 128) & (lum < 90); light = (al > 128) & (lum > 150)
    lab, n = label(dark)
    info = []
    for i in range(1, n + 1):
        m = lab == i; ar = int(m.sum())
        if ar < 80: continue
        frac_new = float((m & ~mdark).sum() / ar)
        info.append((ar, i, round(frac_new, 2), bbox(m)))
    info.sort(reverse=True)
    print('==', nm, f'{time.time()-t:.1f}s')
    for x in info[:8]: print('  D', x)
    vis = np.zeros(a.shape[:2] + (3,), np.uint8) + 200
    cols = rng.integers(40, 255, (n + 1, 3)); cols[0] = 200
    vis[dark] = cols[lab[dark]]
    vis[light] = (255, 255, 255)
    Image.fromarray(vis).resize((627, 627)).save(OUT / f'{nm}_dark.png')
