"""contact sheet of a frames folder: python -B src/contact.py DIR OUT [cols]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1]); fs = sorted(d.glob('t*.jpg')); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
w, h = 480, 270; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * (h + 24)), (20, 20, 20)); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 24)
    S.paste(im, (x, y + 24)); D.text((x + 6, y + 5), f.stem[1:], fill=(255, 212, 59))
S.save(sys.argv[2], quality=80)
