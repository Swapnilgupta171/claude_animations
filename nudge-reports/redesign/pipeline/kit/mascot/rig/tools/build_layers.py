"""Build step 1: split the flat gen/ art into rig layers.

Reads gen/ (never writes there). Writes rig/layers/*.png and rig/work/layers_auto.json.
Run once with system python (Pillow + numpy):  python tools/build_layers.py

Method
- The nine poses share the master hood/body/tail; only face features and hands differ.
- Canonical face void = union of every pose's black face component, holes filled. Anything cream
  inside it is a face feature (eye white, brow/lid stroke, mouth); everything else is body.
- body.png = master with the void painted solid ink (no eyes, no mouth). The tail is cut off at
  TAIL_Y into tail.png so it can sway on its own.
- Per pose: eye whites (convex hull of the cream eye shape, so pupils are removed), pupil ellipse
  measured from the dark pixels inside the hull, brow/lid strokes grouped to the nearest eye,
  the original mouth ('rest'), and the hands (black components that are new vs. the master),
  re-exported as clean silhouettes with a cream rim.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from cc import label, fill_holes, dilate, erode, bbox, hull_mask, soft_dilate

GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
RIG = Path(__file__).parents[1]
L = RIG / 'layers'
for d in ('', 'poses', 'hands', 'wardrobe'):
    (L / d).mkdir(parents=True, exist_ok=True)
TAIL_Y = 880
RIM = 7          # cream rim around hands, canvas px
PREV_RIG = json.load(open(GEN.parent / 'preview' / 'work' / 'rig.json'))

POSES = ['01-neutral', '02-curious', '03-confused', '04-skeptical', '05-surprised',
         '06-thinking', '07-whispering', '08-aha', '09-the-reveal']


def load(p):
    a = np.asarray(Image.open(p).convert('RGBA'))
    lum = a[..., :3].astype(np.int16).mean(-1); al = a[..., 3]
    return a, (al > 128) & (lum < 90), (al > 128) & (lum > 150)


def save_crop(arr, mask, path, pad=2):
    """Save RGBA arr restricted to mask (alpha multiplied) cropped to bbox. Returns [x0,y0] offset."""
    a = arr.copy()
    a[..., 3] = (a[..., 3].astype(np.float32) * mask).astype(np.uint8)
    x0, y0, x1, y1 = bbox(a[..., 3] > 0)
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(a.shape[1], x1 + pad), min(a.shape[0], y1 + pad)
    Image.fromarray(a[y0:y1, x0:x1]).save(path)
    return [int(x0), int(y0)]


def moments(mask):
    ys, xs = np.where(mask)
    cx, cy = xs.mean(), ys.mean()
    cov = np.cov(np.vstack([xs - cx, ys - cy]))
    ev, evec = np.linalg.eigh(cov)
    # semi-axes of the equivalent ellipse
    a, b = 2 * np.sqrt(ev[1]), 2 * np.sqrt(ev[0])
    ang = float(np.degrees(np.arctan2(evec[1, 1], evec[0, 1])))
    return dict(c=[round(float(cx), 1), round(float(cy), 1)], ax=[round(float(a), 1), round(float(b), 1)], ang=round(ang, 1))


ma, mdark, mlight = load(GEN / 'A-master' / 'master.png')
mal = ma[..., 3] > 20
INK = tuple(int(v) for v in np.median(ma[mdark][:, :3], 0)) + (255,)

# ---------------------------------------------------------------- pass 1: void per pose, hands per pose
data = {}
void_union = np.zeros(mdark.shape, bool)
for p in ['master'] + POSES:
    a, dark, light = (ma, mdark, mlight) if p == 'master' else load(GEN / 'B-poses' / f'{p}.png')
    lab, n = label(dark)
    # void = the component containing the face centre region with largest area inside the void bbox
    best, barea = 0, 0
    for i in range(1, n + 1):
        m = lab == i
        ar = int(m[300:800, 420:900].sum())
        if ar > barea: best, barea = i, ar
    void = lab == best
    hands = np.zeros_like(dark)
    if p != 'master':
        for i in range(1, n + 1):
            if i == best: continue
            m = lab == i; ar = int(m.sum())
            if ar < 4000: continue
            if (m & ~mdark).sum() / ar > 0.5: hands |= m
    void_union |= void
    data[p] = dict(a=a, dark=dark, light=light, void=void, hands=hands)
VOID = fill_holes(void_union)
# close tiny slits where a stroke touched the void edge in every pose is NOT done on purpose:
# strokes shared by all poses stay as body art.

# ---------------------------------------------------------------- body + tail
body = ma.copy()
body[VOID] = INK
bal = body[..., 3] > 0
above = np.zeros(bal.shape, bool); above[:TAIL_Y] = True
offs = {}
offs['body'] = save_crop(body, above, L / 'body.png', pad=0)
offs['tail'] = save_crop(body, ~above, L / 'tail.png', pad=0)
Image.fromarray((VOID * 255).astype(np.uint8)).save(RIG / 'work' / 'void.png')

# ---------------------------------------------------------------- per pose features
out = dict(ink=list(INK), tail_y=TAIL_Y, void_bbox=bbox(VOID), body=dict(img='body.png', at=offs['body']),
           tail=dict(img='tail.png', at=offs['tail']), poses={})
for p in POSES:
    d = data[p]; a, dark, light = d['a'], d['dark'], d['light']
    pd = L / 'poses' / p; pd.mkdir(exist_ok=True)
    hands = fill_holes(d['hands'])
    hand_zone = soft_dilate(hands, RIM + 6)
    feat = light & VOID & ~hand_zone
    lab, n = label(feat)
    comps = []
    for i in range(1, n + 1):
        m = lab == i; ar = int(m.sum())
        if ar < 40: continue
        bb = bbox(m)
        comps.append(dict(m=m, area=ar, bb=bb, c=[(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2]))
    # eyes: two largest that contain/adjoin a dark pupil (largest areas work for all nine poses)
    comps.sort(key=lambda c: -c['area'])
    eyes = sorted(comps[:2], key=lambda c: c['c'][0])
    rest = comps[2:]
    mc = PREV_RIG[p]['mouth_c']
    mouth = min(rest, key=lambda c: (c['c'][0] - mc[0]) ** 2 + (c['c'][1] - mc[1]) ** 2)
    rest = [c for c in rest if c is not mouth]
    pose = dict(eyes={}, brows={}, hands={})
    for side, e in zip('LR', eyes):
        white = hull_mask(e['m'])
        pupil = white & ~light & dark
        # keep pupil blobs only (drop antialias rings): erode/dilate
        pupil = dilate(erode(pupil, 2), 2) & white
        wm = moments(white)
        if pupil.sum() < 30:
            pm = dict(c=wm['c'], ax=[wm['ax'][0] * 0.3, wm['ax'][1] * 0.3], ang=90)
        else:
            pm = moments(pupil)
        # white layer: the eye white colour filled over the hull (pupil painted out)
        col = np.median(a[e['m']][:, :3], 0).astype(np.uint8)
        wa = np.zeros_like(a); wa[..., :3] = col
        # anti-aliased edge: inside the hull fully opaque (pupil painted out), on the rim use the
        # drawing's own brightness as coverage so the edge stays as soft as the original line
        lumf = a[..., :3].astype(np.float32).mean(-1)
        cov = np.clip((lumf - 20) / (float(col.mean()) - 20), 0, 1)
        inner = white
        rimz = dilate(white, 2) & ~inner
        alpha = np.where(inner, 1.0, np.where(rimz, cov, 0.0))
        wa[..., 3] = (alpha * 255).astype(np.uint8)
        at = save_crop(wa, dilate(white, 2), pd / f'eye_{side}.png', pad=1)
        pose['eyes'][side] = dict(img=f'poses/{p}/eye_{side}.png', at=at, white=wm, pupil=pm, bbox=bbox(white),
                                  color=[int(v) for v in col])
    # brows: group remaining strokes to nearest eye (by x of centroid vs eye centre)
    groups = {'L': np.zeros(light.shape, bool), 'R': np.zeros(light.shape, bool), 'static': np.zeros(light.shape, bool)}
    void_edge = VOID & ~erode(VOID, 2)
    ex = [pose['eyes']['L']['white']['c'][0], pose['eyes']['R']['white']['c'][0]]
    for c in rest:
        side = 'L' if abs(c['c'][0] - ex[0]) < abs(c['c'][0] - ex[1]) else 'R'
        if (c['m'] & void_edge).sum() > 25:
            side = 'static'   # cream that reaches the void edge: part of this pose's face outline, does not move
        groups[side] |= c['m']
    # stroke pixels include their anti-aliased edge: grow 1px into the (dark) surroundings and keep RGB
    for side, m in groups.items():
        if m.sum() == 0: continue
        # grow 3 px so the anti-aliased edge (grey, neither 'light' nor 'dark') comes along
        # static patches run 12 px past the void edge, onto hood pixels identical to the body layer,
        # so their soft border never sits on the black that body.png paints into the void
        m2 = dilate(m, 12) if side == 'static' else dilate(m, 3) & VOID
        bb = bbox(m)
        at = save_crop(a, m2, pd / f'brow_{side}.png', pad=1)
        pose['brows'][side] = dict(img=f'poses/{p}/brow_{side}.png', at=at, bbox=bb)
        if side == 'static':
            # bake it into a per-pose body at full resolution: no seam after scaling
            pb = body.copy()
            sm = m2 & (pb[..., 3] > 0)
            pb[sm] = a[sm]
            bat = save_crop(pb, above, pd / 'body.png', pad=0)
            pose['body'] = dict(img=f'poses/{p}/body.png', at=bat)
            del pose['brows']['static']
    m2 = dilate(mouth['m'], 3) & VOID
    at = save_crop(a, m2, pd / 'mouth_rest.png', pad=1)
    mm = moments(mouth['m'])
    pose['mouth_rest'] = dict(img=f'poses/{p}/mouth_rest.png', at=at, bbox=mouth['bb'], c=mm['c'])
    # hands: clean silhouette + cream rim, from the pose pixels
    hl, hn = label(hands)
    for i in range(1, hn + 1):
        hm = hl == i
        if hm.sum() < 3000: continue
        cx = (bbox(hm)[0] + bbox(hm)[2]) / 2
        side = 'L' if cx < 640 else 'R'
        # inside the silhouette keep pose pixels (cream finger lines); outside: cream rim
        rim = soft_dilate(hm, RIM) & ~hm
        h = np.zeros_like(a)
        h[hm] = a[hm]; h[hm, 3] = 255
        h[rim] = (253, 236, 214, 255)
        at = save_crop(h, hm | rim, L / 'poses' / p / f'hand_{side}.png', pad=1)
        hb = bbox(hm)
        pose['hands'][side] = dict(img=f'poses/{p}/hand_{side}.png', at=at, bbox=hb,
                                   c=[(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2])
    out['poses'][p] = pose
    print(p, 'eyes', [pose['eyes'][s]['white']['c'] for s in 'LR'], 'pupils', [pose['eyes'][s]['pupil']['c'] for s in 'LR'],
          'brows', list(pose['brows']), 'hands', list(pose['hands']))

json.dump(out, open(RIG / 'work' / 'layers_auto.json', 'w'), indent=1)
print('ok')
