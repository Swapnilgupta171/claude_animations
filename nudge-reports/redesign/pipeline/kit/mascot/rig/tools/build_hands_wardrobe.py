"""Build step 3: hand library (D-hands) and wardrobe (E-wardrobe) layers.

Hands: black silhouette kept as drawn (cream finger lines too), stick removed from the
gripping hand, cream rim added. Anchors per hand, in the layer's own pixel coords:
  'c'    centre of the palm (where the hand attaches to its slot)
  'grip' where a held prop's grip point goes (gripping hand: centre of the removed stick in the fist)
  'tip'  farthest point from the palm (pointing hand: fingertip)
All hands are stored in their drawn orientation (natural side = screen-left hand); the renderer flips for R.

Wardrobe: each item cropped to its bbox. Rings (lei, swim ring, scarf loop) are also split into
_back (upper arc, drawn behind the body) and _front (lower arc + tails, drawn in front).
Writes layers/hands/*.png, layers/wardrobe/*.png and work/hands_wardrobe_auto.json.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from cc import label, fill_holes, dilate, erode, bbox, soft_dilate

GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
RIG = Path(__file__).parents[1]
LH = RIG / 'layers' / 'hands'; LW = RIG / 'layers' / 'wardrobe'
LH.mkdir(parents=True, exist_ok=True); LW.mkdir(parents=True, exist_ok=True)
RIM = 7
CREAM = (253, 236, 214, 255)
HANDS = {'relaxed': '01-relaxed', 'presenting': '02-presenting', 'pointing': '03-pointing', 'fist': '04-fist',
         'whisper': '05-whispering', 'chin': '06-under-chin', 'shrug': '07-shrug', 'grip': '08-gripping-stick'}
WARD = {'fedora': '01-detective-fedora', 'beard': '02-beard-and-moustache', 'sunglasses': '03-sunglasses',
        'cap': '04-baseball-cap', 'headphones': '05-headphones', 'megaphone': '06-megaphone',
        'magnifier': '07-magnifying-glass', 'tophat': '08-top-hat', 'wand': '09-wand', 'bowtie': '10-bow-tie',
        'lei': '11-lei', 'swimring': '12-swim-ring', 'sunhat': '13-sun-hat', 'umbrella': '14-beach-umbrella',
        'scarf': '15-fan-scarf', 'foamfinger': '16-foam-finger'}
RINGS = ('lei', 'swimring', 'scarf')

out = dict(hands={}, wardrobe={})
for key, stem in HANDS.items():
    a = np.asarray(Image.open(GEN / 'D-hands' / f'{stem}.png').convert('RGBA'))
    al = a[..., 3] > 128
    lum = a[..., :3].astype(np.int16).mean(-1)
    sil = fill_holes(al)
    grip = None
    if key == 'grip':
        # the stick is thin: opening removes it, the fist survives
        dark = al & (lum < 90)
        core = dilate(erode(sil, 14), 16) & sil
        stick = sil & ~core
        # stick column: median x of the removed pixels
        ys, xs = np.where(stick)
        sx = float(np.median(xs))
        cb = bbox(core)
        grip = [sx, (cb[1] + cb[3]) / 2]
        sil = core
        # keep the fist pixels; where the stick ran through the fist it is black anyway
    # cream detail lines inside the silhouette stay as drawn
    h = np.zeros_like(a)
    h[sil] = a[sil]
    h[sil, 3] = 255
    hole = sil & ~al          # transparent holes inside (none expected) -> paint ink
    h[hole] = (0, 0, 0, 255)
    rim = soft_dilate(sil, RIM) & ~sil
    h[rim] = CREAM
    m = sil | rim
    x0, y0, x1, y1 = bbox(m)
    x0 -= 2; y0 -= 2; x1 += 2; y1 += 2
    Image.fromarray(h[y0:y1, x0:x1]).save(LH / f'{key}.png')
    ys, xs = np.where(sil)
    c = [float(xs.mean()) - x0, float(ys.mean()) - y0]
    d2 = (xs - xs.mean()) ** 2 + (ys - ys.mean()) ** 2
    k = int(np.argmax(d2)); tip = [float(xs[k]) - x0, float(ys[k]) - y0]
    out['hands'][key] = dict(img=f'hands/{key}.png', size=[x1 - x0, y1 - y0], c=[round(v, 1) for v in c],
                             tip=[round(v, 1) for v in tip],
                             grip=[round(grip[0] - x0, 1), round(grip[1] - y0, 1)] if grip else [round(v, 1) for v in c],
                             src=f'gen/D-hands/{stem}.png')
    print('hand', key, out['hands'][key])

for key, stem in WARD.items():
    a = np.asarray(Image.open(GEN / 'E-wardrobe' / f'{stem}.png').convert('RGBA'))
    al = a[..., 3] > 10
    x0, y0, x1, y1 = bbox(al)
    x0 -= 2; y0 -= 2; x1 += 2; y1 += 2
    crop = a[y0:y1, x0:x1]
    Image.fromarray(crop).save(LW / f'{key}.png')
    item = dict(img=f'wardrobe/{key}.png', size=[x1 - x0, y1 - y0], src=f'gen/E-wardrobe/{stem}.png')
    if key in RINGS:
        cal = crop[..., 3] > 128
        holes = fill_holes(cal) & ~cal
        lab, n = label(holes)
        big = max(range(1, n + 1), key=lambda i: (lab == i).sum())
        hb = bbox(lab == big)
        cy = (hb[1] + hb[3]) / 2
        # split along the hole's horizontal centre line, with a soft 6 px blend
        yy = np.arange(crop.shape[0])[:, None].astype(np.float32)
        w = np.clip((yy - (cy - 3)) / 6.0, 0, 1)          # 0 above (back) -> 1 below (front)
        if key == 'scarf':
            # the scarf's tails hang from the front; everything below the hole centre is front
            pass
        back = crop.copy(); front = crop.copy()
        back[..., 3] = (crop[..., 3] * (1 - w)).astype(np.uint8)
        front[..., 3] = (crop[..., 3] * np.broadcast_to(w, crop.shape[:2])).astype(np.uint8)
        Image.fromarray(back).save(LW / f'{key}_back.png')
        Image.fromarray(front).save(LW / f'{key}_front.png')
        item['split_y'] = round(cy, 1)
        item['hole'] = hb
    out['wardrobe'][key] = item
    print('ward', key, item['size'], item.get('hole'))

json.dump(out, open(RIG / 'work' / 'hands_wardrobe_auto.json', 'w'), indent=1)
