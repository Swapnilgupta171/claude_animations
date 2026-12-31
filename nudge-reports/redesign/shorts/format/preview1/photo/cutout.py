"""Hand-made photo cut-outs as paper stickers (no download, no AI service).
python photo/cutout.py  -> photo/*.png (RGBA, photo + cream paper border + ink line) and photo/check_*.jpg (full-size checks)

Each person is a hand-traced polygon in SOURCE pixels (traced on photo/grid_view.py crops), or a colour key where the
background is plain. The bottom is a torn paper edge, cut above any logo, crest or pin. Bystanders are outside the polygon.
Licences: see ../../../photos/CREDITS.md. The CC BY-SA photo (Chin Yu Chu) stays CC BY-SA once edited: say "cut out" in the credit."""
import random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps
H = Path(__file__).resolve().parent; PH = H.parent.parent.parent / 'photos'
CREAM, INK = (255, 249, 236), (20, 18, 24)

def torn(x0, x1, y, amp=16, step=26, seed=1):
    """a ragged paper edge from x1 back to x0 at height y"""
    r = random.Random(seed); pts = []; x = x1
    while x > x0: pts.append((x, y + r.uniform(-amp, amp))); x -= step * r.uniform(.6, 1.3)
    return pts + [(x0, y + r.uniform(-amp, amp))]

def sticker(rgb, mask, scale, border, line, out, grade=True):
    """rgb: PIL RGB crop, mask: L crop (same size). Scales, grades a little toward the print look, adds border + ink line."""
    w, h = round(rgb.width * scale), round(rgb.height * scale); rgb = rgb.resize((w, h), Image.LANCZOS); mask = mask.resize((w, h), Image.LANCZOS)
    if grade:
        rgb = ImageEnhance.Contrast(rgb).enhance(1.12); rgb = ImageEnhance.Color(rgb).enhance(1.12)
        a = np.asarray(rgb).astype(float); a = a * np.array([1.03, 1.0, .95]); rgb = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    pad = border + line + 6; W, Hh = w + 2 * pad, h + 2 * pad
    m = Image.new('L', (W, Hh), 0); m.paste(mask, (pad, pad)); m = m.point(lambda v: 255 if v > 110 else 0)
    def grow(im, r):       # round dilation by distance: repeated 3x3 max filters on a half-size copy keep it quick
        k = 2; s = im.resize((W // k, Hh // k), Image.BILINEAR)
        for _ in range(max(1, r // k)): s = s.filter(ImageFilter.MaxFilter(3))
        return s.resize((W, Hh), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 120 else 0)
    mb = grow(m, border); ml = grow(mb, line)
    out_im = Image.new('RGBA', (W, Hh), (0, 0, 0, 0))
    out_im.paste(Image.new('RGBA', (W, Hh), INK + (255,)), (0, 0), ml)
    out_im.paste(Image.new('RGBA', (W, Hh), CREAM + (255,)), (0, 0), mb)
    ph = Image.new('RGBA', (W, Hh)); ph.paste(rgb, (pad, pad))
    soft = Image.new('L', (W, Hh), 0); soft.paste(mask, (pad, pad)); soft = soft.filter(ImageFilter.GaussianBlur(.8))
    out_im.paste(ph, (0, 0), soft)
    bb = out_im.getbbox(); out_im = out_im.crop(bb); out_im.save(H / out); return out_im

def check(im, name):
    bg = Image.new('RGB', im.size, (226, 40, 40)); bg.paste(im, (0, 0), im); bg.save(H / f'check_{name}.jpg', quality=90)

# ---- IShowSpeed, Chinatown 2024 (Chin Yu Chu, CC BY-SA 2.0). Head, neck and collar only: the cut sits above the pin, flag, swoosh and crest.
SPEED = [(430, 345), (480, 318), (560, 292), (650, 268), (760, 252), (880, 230), (1000, 220), (1150, 214), (1205, 225), (1225, 262), (1262, 298),
         (1345, 318), (1420, 360), (1480, 410), (1530, 470), (1580, 545), (1620, 640), (1640, 750), (1632, 880), (1606, 1000), (1560, 1100), (1515, 1200),
         (1478, 1285), (1420, 1335), (1360, 1345), (1312, 1350),   # hair behind the ear, then the lobe (no dangling dread, no white shirt)
         (1288, 1400), (1265, 1500), (1252, 1620), (1300, 1670), (1362, 1700), (1392, 1800), (1430, 1880), (1500, 1915), (1580, 1950)]
SPEED_L = [(300, 1990), (305, 1870), (340, 1800), (400, 1745), (470, 1712), (525, 1688), (578, 1640), (556, 1560), (528, 1462), (506, 1300), (498, 1150), (480, 1010),
           (400, 985), (330, 990), (280, 962), (258, 900), (248, 820), (245, 720), (252, 630), (270, 545), (292, 465), (325, 405), (375, 365)]

FACE = [(470, 1000), (510, 780), (610, 570), (800, 470), (1000, 462), (1160, 515), (1260, 660), (1305, 900), (1335, 1045), (1462, 1095), (1470, 1300),
        (1330, 1365), (1300, 1500), (1290, 1640), (1600, 1950), (1600, 2100), (280, 2100), (280, 1800), (520, 1660), (500, 1300)]

def speed():
    im = Image.open(PH / 'speed-2024-chinatown.jpg').convert('RGB')
    poly = SPEED + torn(300, 1580, 1985, 14, 30, 7) + SPEED_L
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    # background peeking between the curls: outside the face/neck area, bright or yellow-green pixels go to hair black
    keep = Image.new('L', im.size, 0); ImageDraw.Draw(keep).polygon(FACE, fill=255); keep = np.asarray(keep.filter(ImageFilter.GaussianBlur(14))) / 255
    a = np.asarray(im).astype(float); lum = a @ [.3, .55, .15]; yel = np.clip((a[..., 1] - a[..., 2] - 25) / 30, 0, 1)
    warm = np.clip((a[..., 0] - a[..., 2] - 18) / 22, 0, 1) * np.clip((lum - 32) / 26, 0, 1)
    k = np.clip(np.maximum.reduce([(lum - 62) / 50, yel, warm]), 0, 1) * (1 - keep) * .94; hair = np.array([24, 21, 22.])
    im = Image.fromarray((a * (1 - k[..., None]) + hair * k[..., None]).astype('uint8'))
    box = (150, 150, 1720, 2030); s = sticker(im.crop(box), m.crop(box), .85, 28, 13, 'speed_cut.png'); check(s, 'speed'); return s

# ---- MrBeast 2026 (Tyren Redd, CC BY 4.0). Plain blue-grey wall: keyed on red minus blue, torn off across the chest.
def mrbeast():
    im = Image.open(PH / 'mrbeast-2026.png').convert('RGB'); a = np.asarray(im).astype(float)
    k = np.clip((a[..., 0] - a[..., 2] + 16) / 16, 0, 1)
    m = Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))
    cut = Image.new('L', im.size, 0); ImageDraw.Draw(cut).polygon([(0, 0), (1862, 0), (1862, 2050)] + torn(0, 1862, 2150, 18, 34, 3)[1:] + [(0, 2150)], fill=255)
    m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(cut)))
    b = m.point(lambda v: 255 if v > 110 else 0); ImageDraw.floodfill(b, (5, 5), 128)          # fill holes (blue eyes would key out)
    m = Image.fromarray(np.where(np.asarray(b) == 128, np.asarray(m), 255).astype('uint8'))
    box = (0, 60, 1862, 2190); s = sticker(im.crop(box), m.crop(box), .62, 28, 13, 'mrbeast_cut.png'); check(s, 'mrbeast'); return s

# ---- IShowSpeed, arcade 2021 (James Parker, CC BY 2.0). Soft photo, so only a small instant-photo card, face only (no hoodie logo, no bystanders).
def arcade():
    im = Image.open(PH / 'speed-2021-arcade.jpg').convert('RGB').crop((290, 50, 640, 435)).resize((400, 440), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    W, Hh = 440, 540; c = Image.new('RGBA', (W + 12, Hh + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, W + 11, Hh + 11), 10, fill=INK + (255,)); d.rounded_rectangle((6, 6, W + 5, Hh + 5), 8, fill=CREAM + (255,))
    c.paste(im, (26, 26)); d.rectangle((25, 25, 426, 466), outline=INK + (255,), width=3)
    c.save(H / 'speed_card.png'); check(c, 'arcade'); return c

if __name__ == '__main__':
    for f in (speed, mrbeast, arcade): s = f(); print(f.__name__, s.size)
