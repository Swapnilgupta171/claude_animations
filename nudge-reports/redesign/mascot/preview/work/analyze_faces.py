# Step 1 (system python, Pillow): dump light/dark masks of each pose to .npy
# Step 2 (venv python, scipy):    label components -> faces_raw.json
# Usage: python analyze_faces.py dump   |   venv\python analyze_faces.py label
import sys, json
from pathlib import Path
import numpy as np
GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
W = Path(__file__).parent / 'masks'; W.mkdir(exist_ok=True)
names = ['A-master/master.png'] + sorted('B-poses/' + p.name for p in (GEN / 'B-poses').glob('*.png'))

if sys.argv[1] == 'dump':
    from PIL import Image
    for n in names:
        a = np.asarray(Image.open(GEN / n).convert('RGBA')).astype(np.int16)
        lum = a[..., :3].mean(-1); al = a[..., 3]
        light = (al > 128) & (lum > 150)
        dark = (al > 128) & (lum < 70)
        np.save(W / (Path(n).stem + '_light.npy'), light)
        np.save(W / (Path(n).stem + '_dark.npy'), dark)
        np.save(W / (Path(n).stem + '_alpha.npy'), al > 20)
else:
    from scipy import ndimage as nd
    out = {}
    for n in names:
        s = Path(n).stem
        light = np.load(W / (s + '_light.npy')); dark = np.load(W / (s + '_dark.npy'))
        lab, k = nd.label(light)
        comps = []
        for i, sl in enumerate(nd.find_objects(lab), 1):
            m = lab[sl] == i; area = int(m.sum())
            if area < 150: continue
            # ring around the component: fraction that is dark (enclosed by face void?)
            big = np.zeros_like(light); big[sl] = m
            ring = nd.binary_dilation(big, iterations=4) & ~big
            frac = float(dark[ring].mean())
            comps.append(dict(id=i, area=area, x0=sl[1].start, y0=sl[0].start, x1=sl[1].stop, y1=sl[0].stop, darkring=round(frac, 2)))
        # face void: biggest dark component that is not an outline? take dark components by area
        dl, dk = nd.label(dark)
        areas = nd.sum(dark, dl, range(1, dk + 1))
        darks = []
        for i, sl in enumerate(nd.find_objects(dl), 1):
            if areas[i - 1] < 2000: continue
            darks.append(dict(id=i, area=int(areas[i - 1]), x0=sl[1].start, y0=sl[0].start, x1=sl[1].stop, y1=sl[0].stop))
        out[s] = dict(light=comps, dark=darks)
    json.dump(out, open(Path(__file__).parent / 'faces_raw.json', 'w'), indent=1)
    for s, v in out.items():
        print('==', s)
        for c in v['light']:
            if c['darkring'] > 0.6: print('  L', c)
        for c in v['dark']: print('  D', c)
