"""Make cover.jpg: a frame from the video with the title on a felt-paper banner (over the caption area).

  python tools/cover.py <video.mp4> <out.jpg> "<cover text>" [--t 1.5]

Cover text: script.json "cover" ("|" forces a line break) (or "title" when there is no "cover"). Mark ONE word with * to underline it,
e.g. "Boundaries Aren't *Walls". Use --t (or script.json "cover_t") to pick the moment of the frame.

  --soft             a soothing cover: warm window light over the frame, a gentle vignette, warm brown ink, rose underline
  --sub "a line"     a small handwritten line under the banner (e.g. "a soft reminder for sensitive souls")
(script.json: "cover_soft": true, "cover_sub": "...")
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import os, random, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTS = Path(__file__).resolve().parent.parent / 'engine' / 'fonts'
INK, PAPER, ACCENT = (27, 36, 64), (246, 240, 228), (226, 110, 104)


def font(size):
    f = ImageFont.truetype(str(FONTS / 'Fraunces.ttf'), size)
    for v in ('Bold', 'SemiBold', 'Black'):
        try: f.set_variation_by_name(v); break
        except Exception: pass
    return f


def wrap(words, f, maxw, d):
    lines, cur = [], []
    for w in words:
        test = ' '.join(x.lstrip('*') for x in cur + [w])
        if cur and d.textlength(test, font=f) > maxw: lines.append(cur); cur = [w]
        else: cur.append(w)
    if cur: lines.append(cur)
    return lines


def serif(size):
    return ImageFont.truetype(str(FONTS / 'InstrumentSerif.ttf'), size)


def soothe(im):
    """Warm window light from the top left, and a gentle vignette: the frame feels like late afternoon."""
    W, H = im.size
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse([-W * 0.5, -H * 0.35, W * 1.0, H * 0.55], fill=95)
    im = Image.composite(Image.new('RGB', (W, H), (255, 232, 205)), im, glow.filter(ImageFilter.GaussianBlur(W // 5)))
    vig = Image.new('L', (W, H), 70)
    ImageDraw.Draw(vig).ellipse([-W * 0.25, -H * 0.12, W * 1.25, H * 1.12], fill=0)
    return Image.composite(Image.new('RGB', (W, H), (52, 28, 30)), im, vig.filter(ImageFilter.GaussianBlur(W // 6)))


def make(video, out, text, t=1.5, soft=False, sub=None):
    with tempfile.TemporaryDirectory() as td:
        fr = Path(td) / 'f.png'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', str(video), '-frames:v', '1', str(fr)], check=True)
        im = Image.open(fr).convert('RGB')
    if soft: im = soothe(im)
    ink, accent = ((74, 44, 46), (214, 128, 122)) if soft else (INK, ACCENT)
    W, H = im.size
    words = text.replace('|', ' ').upper().split()
    d = ImageDraw.Draw(im)
    size = int(W * 0.105)
    while True:   # biggest size that fits in at most 3 lines ("|" in the text forces a line break)
        f = font(size)
        lines = [ln.split() for ln in text.upper().split('|')] if '|' in text else wrap(words, f, W * 0.8, d)
        if (len(lines) <= 3 and all(d.textlength(' '.join(x.lstrip('*') for x in ln), font=f) <= W * 0.86 for ln in lines)) or size < 50: break
        size -= 6
    lh = int(size * 1.18)
    bh = lh * len(lines) + int(size * 0.9)
    by = int(H * (0.75 if soft else 0.70)) - bh // 2   # over the caption band, so the half-sentence caption is hidden (soft: a little lower, clear of the face)

    # paper banner with a soft shadow and torn-looking edges
    rnd = random.Random(7)
    j = 3 if soft else 6
    pts_top = [(x, by + rnd.randint(-j, j)) for x in range(int(W * 0.04), int(W * 0.96) + 1, 40)]
    pts_bot = [(x, by + bh + rnd.randint(-j, j)) for x in range(int(W * 0.96), int(W * 0.04) - 1, -40)]
    shape = pts_top + pts_bot
    sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).polygon([(x + 10, y + 16) for x, y in shape], fill=70 if soft else 110)
    im.paste((0, 0, 0), (0, 0), sh.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(im).polygon(shape, fill=PAPER)

    d = ImageDraw.Draw(im)
    y = by + int(size * 0.45)
    for ln in lines:
        plain = ' '.join(w.lstrip('*') for w in ln)
        x = (W - d.textlength(plain, font=f)) / 2
        for w in ln:
            word = w.lstrip('*'); wl = d.textlength(word, font=f)
            d.text((x, y), word, font=f, fill=ink)
            if w.startswith('*'): d.rounded_rectangle([x, y + size * 1.02, x + wl, y + size * 1.02 + max(6, size // 11)], radius=4, fill=accent)
            x += wl + d.textlength(' ', font=f)
        y += lh
    if sub:   # a small handwritten line on a cream slip under the banner
        fs = serif(int(W * 0.052)); tw = d.textlength(sub, font=fs); sy = by + bh + int(H * 0.022)
        slip = [(W - tw) / 2 - 34, sy, (W + tw) / 2 + 34, sy + int(W * 0.052 * 1.5)]
        d.rounded_rectangle(slip, radius=10, fill=(251, 244, 234))
        d.text(((W - tw) / 2, sy + int(W * 0.052 * 0.18)), sub, font=fs, fill=ink)
    im.save(out, quality=92)
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 3: print(__doc__); sys.exit(2)
    t = float(a[a.index('--t') + 1]) if '--t' in a else 1.5
    sub = a[a.index('--sub') + 1] if '--sub' in a else None
    print(make(a[0], a[1], a[2], t, soft='--soft' in a, sub=sub))
