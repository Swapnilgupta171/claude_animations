"""storyboard-full.jpg: one real frame from the middle of every scene, with its time, chapter and a short note.
python -B src/sheet.py   (after capture.py tmp/frames scenes)"""
import json, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
F = Path(__file__).resolve().parent.parent
cues = json.load(open(F / 'tmp' / 'cues.json')); total = cues['TOTAL']; chap = cues['chapters']
d = F / 'tmp' / 'frames'
COLS, W, H, CAP = 6, 560, 315, 96
sc = cues['scenes']; rows = (len(sc) + COLS - 1) // COLS
S = Image.new('RGB', (COLS * (W + 10) + 10, 110 + rows * (H + CAP + 10)), (24, 24, 26)); dr = ImageDraw.Draw(S)
fb = ImageFont.truetype('C:/Windows/Fonts/consolab.ttf', 22); fs = ImageFont.truetype('C:/Windows/Fonts/consola.ttf', 15); ft = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 40)
dr.text((14, 20), 'Why the Algorithm Keeps Showing You IShowSpeed and GTA 6 · full preview storyboard', font=ft, fill=(242, 234, 219))
dr.text((14, 70), f'{len(sc)} scenes · {int(total // 60)}:{total % 60:04.1f} · one real frame from the middle of each scene', font=fb, fill=(170, 170, 170))
for i, (a, b, note) in enumerate(sc):
    t = round((a + min(b, total)) / 2, 2); f = d / f't{t:07.2f}.jpg'
    x, y = 10 + (i % COLS) * (W + 10), 110 + (i // COLS) * (H + CAP + 10)
    if f.exists(): S.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y))
    ch = [n for tt, n in chap if tt <= a + .01]; ch = ch[-1] if ch else ''
    dr.rectangle([x, y, x + 96, y + 28], fill=(232, 56, 46)); dr.text((x + 6, y + 3), f'{int(a // 60)}:{a % 60:04.1f}', font=fb, fill='white')
    dr.text((x + 104, y + 4), ch.upper(), font=fb, fill=(255, 212, 59), stroke_width=2, stroke_fill=(0, 0, 0))
    for j, line in enumerate(textwrap.wrap(note, 68)[:5]): dr.text((x, y + H + 4 + j * 18), line, font=fs, fill=(200, 200, 200))
out = F / 'storyboard-full.jpg'; S.save(out, quality=82); print(out, S.size)
