"""Contact sheet of captured frames: python -B src/contact.py DIR OUT.jpg [cols] [from] [to]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
d = Path(sys.argv[1]); out = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
a = float(sys.argv[4]) if len(sys.argv) > 4 else 0; b = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9
fs = [f for f in sorted(d.glob('t*.jpg')) if a <= float(f.stem[1:]) <= b]
W, H = 640, 360; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * (W + 6), rows * (H + 6)), (30, 30, 30)); dr = ImageDraw.Draw(S)
fn = ImageFont.truetype('C:/Windows/Fonts/consolab.ttf', 26)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((W, H)); x, y = (i % cols) * (W + 6), (i // cols) * (H + 6); S.paste(im, (x, y))
    t = float(f.stem[1:]); dr.rectangle([x, y, x + 110, y + 32], fill=(232, 56, 46)); dr.text((x + 6, y + 3), f'{int(t // 60)}:{t % 60:04.1f}', font=fn, fill='white')
S.save(out, quality=80); print(out, S.size, len(fs))
