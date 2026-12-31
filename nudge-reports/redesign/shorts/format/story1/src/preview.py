import sys
from pathlib import Path
from PIL import Image
H = Path(__file__).resolve().parent.parent
f = [p for p in sorted(H.glob('[0-9][0-9]-*.png')) if len(sys.argv) < 2 or int(p.name[:2]) in map(int, sys.argv[1:])]
S = Image.new('RGB', (len(f) * 660, 1160), 'white')
for i, p in enumerate(f): S.paste(Image.open(p).convert('RGB').resize((650, 1156), Image.LANCZOS), (i * 660, 0))
S.save(H / 'tmp' / 'pv.png')
