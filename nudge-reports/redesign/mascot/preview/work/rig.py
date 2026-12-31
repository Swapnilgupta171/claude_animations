"""Mascot rig v0 for the 20 s direction preview.

Builds the hooded ghost per frame from the flat pose PNGs in gen/ (read-only):
  pose (baked hands/eyes)  +  code-drawn mouth (baked mouth painted out)  +  blink lids
  +  wardrobe items placed by a hand-tuned anchor table  +  cream sticker rim (so black hands
  stay visible on dark or saturated backgrounds).
All coordinates are in the 1254x1254 gen canvas ("full" units). PAD adds headroom above for hats.
Masks come from analyze_faces.py + rig_masks.py (masks/*.npy, rig.json).
"""
import json, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
HERE = Path(__file__).parent
MASKS = HERE / 'masks'
PAD = 220                      # headroom (full units) above the 1254 canvas for hats
WS = 0.74                      # working scale: full units -> working pixels
CREAM = (253, 236, 214, 255)
INK = (16, 14, 14, 255)
CAVITY = (96, 24, 30, 255)
TONGUE = (232, 112, 102, 255)
MOUTH_SCALE = 1.45             # talking mouths are drawn larger than the baked ones so they read at 1080p

POSES = {
    'neutral': '01-neutral', 'curious': '02-curious', 'confused': '03-confused',
    'skeptical': '04-skeptical', 'surprised': '05-surprised', 'thinking': '06-thinking',
    'whisper': '07-whispering', 'aha': '08-aha', 'reveal': '09-the-reveal',
}

# Wardrobe anchor table: file, centre (x, y in full units, y without PAD), width (full), rotation (deg, ccw), layer
WARDROBE = {
    'fedora':  dict(f='01-detective-fedora', c=(640, 205), w=560, rot=14, layer='front'),
    'beard':   dict(f='02-beard-and-moustache', c=(768, 760), w=300, rot=6, layer='front'),
    'glass':   dict(f='07-magnifying-glass', c=(1010, 610), w=210, rot=-28, layer='front'),
    'tophat':  dict(f='08-top-hat', c=(628, 150), w=430, rot=14, layer='front'),
    'bowtie':  dict(f='10-bow-tie', c=(730, 880), w=210, rot=4, layer='front'),
    'wand':    dict(f='09-wand', c=(1080, 650), w=230, rot=0, layer='back'),
}
OUTFITS = {
    'plain': [],
    'detective': ['fedora', 'beard'],
    'magician': ['tophat', 'bowtie'],
}


def _s(v):
    return int(round(v * WS))


def _crop_alpha(im):
    return im.crop(im.getchannel('A').getbbox())


class Rig:
    def __init__(self):
        self.rig = json.load(open(HERE / 'rig.json'))
        W, H = _s(1254), _s(1254 + PAD)
        self.size = (W, H)
        self.orig, self.clean, self.eyes = {}, {}, {}
        for key, stem in POSES.items():
            src = Image.open(GEN / 'B-poses' / f'{stem}.png').convert('RGBA')
            canvas = Image.new('RGBA', (1254, 1254 + PAD), (0, 0, 0, 0)); canvas.paste(src, (0, PAD))
            a = np.asarray(canvas).copy()
            mouth = np.zeros(a.shape[:2], bool); mouth[PAD:] = np.load(MASKS / f'{stem}_mouth.npy')
            # paint the baked mouth with the face-void ink (only where the pose is opaque)
            m2 = mouth & (a[..., 3] > 0)
            a[m2] = INK
            clean = Image.fromarray(a)
            self.orig[key] = canvas.resize((W, H), Image.LANCZOS)
            self.clean[key] = clean.resize((W, H), Image.LANCZOS)
            eyes = []
            for side in ('eyeL', 'eyeR'):
                mm = np.zeros(a.shape[:2], bool); mm[PAD:] = np.load(MASKS / f'{stem}_{side}.npy')
                mi = Image.fromarray((mm * 255).astype('uint8')).resize((W, H), Image.BILINEAR)
                arr = np.asarray(mi) > 110
                ys, xs = np.where(arr)
                eyes.append((arr, ys.min(), ys.max(), xs.min(), xs.max()))
            self.eyes[key] = eyes
        self.items = {}
        for k, d in WARDROBE.items():
            im = _crop_alpha(Image.open(GEN / 'E-wardrobe' / f"{d['f']}.png").convert('RGBA'))
            w = _s(d['w']); h = int(im.height * w / im.width)
            im = im.resize((w, h), Image.LANCZOS).rotate(d['rot'], resample=Image.BICUBIC, expand=True)
            self.items[k] = (im, (_s(d['c'][0]) - im.width // 2, _s(d['c'][1] + PAD) - im.height // 2), d['layer'])
        self._rim_cache = {}

    # ---------- mouth shapes (drawn at 4x, downsampled for anti-aliasing) ----------
    MOUTHS = ['closed', 'small', 'mid', 'wide', 'O', 'E', 'smile']

    def mouth_patch(self, shape, u):
        """u = nominal mouth width in working px. Returns RGBA patch centred on the mouth."""
        S = 4; U = u * S
        pw, ph = int(U * 1.5), int(U * 1.2)
        im = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        cx, cy = pw / 2, ph * 0.42

        def dpoly(w, h, top, sag=0.08):
            # top edge: gentle smile curve; bottom: half ellipse -> rubber-hose "D" mouth
            pts = [(cx - w / 2 + w * i / 16, top + math.sin(math.pi * i / 16) * h * sag) for i in range(17)]
            pts += [(cx + w / 2 * math.cos(math.pi * i / 24), top + h * math.sin(math.pi * i / 24)) for i in range(25)]
            return pts

        def dshape(w, h, fill):
            d.polygon(dpoly(w, h, cy - h * 0.3), fill=fill)

        def open_mouth(w, h):
            top = cy - h * 0.3
            d.polygon(dpoly(w, h, top), fill=CREAM)
            iw, ih = w - U * 0.14, h - U * 0.14
            itop = top + U * 0.06
            d.polygon(dpoly(iw, ih, itop), fill=CAVITY)
            d.chord([cx - iw * 0.3, itop + ih * 0.5, cx + iw * 0.3, itop + ih * 1.0], 180, 360, fill=TONGUE)

        if shape == 'closed':
            pts = [(cx - U * 0.38 + i * U * 0.76 / 12, cy + math.sin(i / 12 * math.pi) * U * 0.1) for i in range(13)]
            d.line(pts, fill=CREAM, width=int(U * 0.11), joint='curve')
            for p in (pts[0], pts[-1]):
                r = U * 0.055; d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=CREAM)
        elif shape == 'small':
            dshape(U * 0.5, U * 0.32, CREAM)
            d.chord([cx - U * 0.16, cy - U * 0.06, cx + U * 0.16, cy + U * 0.12], 0, 180, fill=CAVITY)
        elif shape == 'mid':
            open_mouth(U * 0.74, U * 0.55)
        elif shape == 'wide':
            open_mouth(U * 0.95, U * 0.8)
        elif shape == 'O':
            d.ellipse([cx - U * 0.27, cy - U * 0.3, cx + U * 0.27, cy + U * 0.38], fill=CREAM)
            d.ellipse([cx - U * 0.17, cy - U * 0.19, cx + U * 0.17, cy + U * 0.27], fill=CAVITY)
            d.ellipse([cx - U * 0.12, cy + U * 0.06, cx + U * 0.12, cy + U * 0.26], fill=TONGUE)
        elif shape == 'E':
            d.rounded_rectangle([cx - U * 0.5, cy - U * 0.14, cx + U * 0.5, cy + U * 0.2], radius=U * 0.16, fill=CREAM)
            d.rounded_rectangle([cx - U * 0.4, cy - U * 0.02, cx + U * 0.4, cy + U * 0.1], radius=U * 0.06, fill=CAVITY)
        elif shape == 'smile':
            d.chord([cx - U * 0.45, cy - U * 0.35, cx + U * 0.45, cy + U * 0.35], 0, 180, fill=CREAM)
            d.chord([cx - U * 0.3, cy - U * 0.12, cx + U * 0.3, cy + U * 0.25], 0, 180, fill=CAVITY)
        return im.resize((pw // S, ph // S), Image.LANCZOS)

    def rim(self, pose, outfit, img):
        key = (pose, outfit)
        if key not in self._rim_cache:
            a = img.getchannel('A').point(lambda v: 255 if v > 40 else 0)
            small = a.resize((a.width // 2, a.height // 2), Image.BILINEAR).filter(ImageFilter.MaxFilter(9))
            r = small.resize(a.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2))
            rim = Image.new('RGBA', img.size, CREAM); rim.putalpha(r)
            self._rim_cache[key] = rim
        return self._rim_cache[key]

    def draw(self, pose='neutral', mouth=None, blink=0.0, outfit='plain', rim=True):
        """mouth=None keeps the pose's baked mouth (the 'rest' expression)."""
        base = (self.orig if mouth is None else self.clean)[pose].copy()
        if blink > 0.02:
            a = np.asarray(base).copy()
            for arr, y0, y1, x0, x1 in self.eyes[pose]:
                cut = y0 + (y1 - y0) * min(1.0, blink)
                rows = np.arange(a.shape[0])[:, None]
                m = arr & (rows <= cut)
                a[m] = INK
            base = Image.fromarray(a)
            if blink >= 0.9:
                d = ImageDraw.Draw(base)
                for arr, y0, y1, x0, x1 in self.eyes[pose]:
                    yy = y0 + (y1 - y0) * 0.62; w = (x1 - x0)
                    d.arc([x0 + w * 0.12, yy - w * 0.18, x1 - w * 0.12, yy + w * 0.18], 15, 165, fill=CREAM, width=max(3, int(w * 0.07)))
        out = Image.new('RGBA', base.size, (0, 0, 0, 0))
        names = OUTFITS.get(outfit, [])
        for n in names:
            im, pos, layer = self.items[n]
            if layer == 'back': out.alpha_composite(im, pos)
        out.alpha_composite(base)
        for n in names:
            im, pos, layer = self.items[n]
            if layer == 'front': out.alpha_composite(im, pos)
        if mouth is not None:  # after wardrobe, so a beard never hides the lip-sync
            r = self.rig[POSES[pose]]
            mb = r['mouth_bbox']
            u = max(78, mb[2] - mb[0]) * WS * MOUTH_SCALE
            p = self.mouth_patch(mouth, u).rotate(8, resample=Image.BICUBIC)
            cx, cy = _s(r['mouth_c'][0]), _s(r['mouth_c'][1] + PAD) + (_s(28) if 'beard' in names else 0)
            out.alpha_composite(p, (int(cx - p.width / 2), int(cy - p.height * 0.42)))
        if rim:
            final = self.rim(pose, outfit, out).copy(); final.alpha_composite(out); return final
        return out


if __name__ == '__main__':
    # test sheet: all poses x 3 outfits, plus a mouth chart
    R = Rig()
    tiles = []
    for outfit in ('plain', 'detective', 'magician'):
        for p in ('neutral', 'thinking', 'whisper', 'reveal', 'aha', 'surprised'):
            tiles.append(R.draw(p, mouth=None if outfit == 'plain' else 'mid', outfit=outfit, blink=0.5 if p == 'aha' else 0))
    tw, th = tiles[0].size; sc = 0.4
    sheet = Image.new('RGB', (int(tw * sc) * 6, int(th * sc) * 3), (230, 120, 60))
    for i, t in enumerate(tiles):
        t = t.resize((int(tw * sc), int(th * sc)), Image.LANCZOS)
        sheet.paste(t, ((i % 6) * t.width, (i // 6) * t.height), t)
    sheet.save(HERE / 'test_outfits.png')
    chart = Image.new('RGB', (len(R.MOUTHS) * 160, 160), (16, 14, 14))
    for i, m in enumerate(R.MOUTHS):
        p = R.mouth_patch(m, 100); chart.paste(p, (i * 160 + 5, 10), p)
    chart.save(HERE / 'test_mouths.png')
    print('ok', R.size)
