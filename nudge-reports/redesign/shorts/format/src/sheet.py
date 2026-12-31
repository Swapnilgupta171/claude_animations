import sys
from pathlib import Path
from PIL import Image
H = Path(__file__).resolve().parent.parent
f = sorted((H / 'look').glob('0*.png')); w, h, g = 540, 960, 20
S = Image.new('RGB', (4 * w + 5 * g, 2 * h + 3 * g), '#FEF2E1')
for i, p in enumerate(f): S.paste(Image.open(p).convert('RGB').resize((w, h), Image.LANCZOS), (g + (i % 4) * (w + g), g + (i // 4) * (h + g)))
S.save(H / 'look' / 'contact-sheet.png')
