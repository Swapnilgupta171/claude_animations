"""Quick contact sheet of captured frames: python -B src/contact.py tmp/f1 tmp/sheet_f1.jpg [cols] [width]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
d, out = Path(sys.argv[1]), sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 270
fs = sorted(d.glob('t*.jpg')); th = tw * 16 // 9; rows = (len(fs) + cols - 1) // cols
im = Image.new('RGB', (cols * tw, rows * th), 'black'); dr = ImageDraw.Draw(im)
try: font = ImageFont.truetype('arial.ttf', max(14, tw // 12))
except Exception: font = None
for i, f in enumerate(fs):
    x, y = tw * (i % cols), th * (i // cols); im.paste(Image.open(f).resize((tw, th)), (x, y))
    dr.rectangle((x, y, x + tw // 2.6, y + tw // 9), fill='black'); dr.text((x + 4, y + 2), f.stem[1:] + 's', fill='white', font=font)
im.save(out, quality=85); print(out, im.size)
