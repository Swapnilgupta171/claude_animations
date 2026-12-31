"""Contact sheet: python harness/sheet.py out.jpg "Label A=path/a.jpg" "Label B=path/b.jpg" ... [--cols 4] [--w 360] [--title "..."]
Each tile is the frame scaled to width --w (9:16), with its label under it. Paths are relative to where you run it."""
import sys
from PIL import Image, ImageDraw, ImageFont

args = sys.argv[1:]
out = args.pop(0)
cols, tw, title = 4, 360, None
items = []
i = 0
while i < len(args):
    a = args[i]
    if a == '--cols': cols = int(args[i + 1]); i += 2; continue
    if a == '--w': tw = int(args[i + 1]); i += 2; continue
    if a == '--title': title = args[i + 1]; i += 2; continue
    label, _, p = a.rpartition('=') if '=' in a else ('', '', a)
    items.append((label, p)); i += 1

th = tw * 16 // 9
lab = 64
pad = 14
top = 80 if title else 0
rows = (len(items) + cols - 1) // cols
W = cols * tw + (cols + 1) * pad
H = top + rows * (th + lab) + (rows + 1) * pad
sheet = Image.new('RGB', (W, H), (245, 238, 228))
d = ImageDraw.Draw(sheet)
def font(sz):
    for f in ['C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf']:
        try: return ImageFont.truetype(f, sz)
        except OSError: pass
    return ImageFont.load_default()
fl, ft = font(20), font(40)
if title: d.text((pad, 20), title, fill=(50, 30, 30), font=ft)
for k, (label, p) in enumerate(items):
    r, c = divmod(k, cols)
    x, y = pad + c * (tw + pad), top + pad + r * (th + lab + pad)
    im = Image.open(p).convert('RGB').resize((tw, th), Image.LANCZOS)
    sheet.paste(im, (x, y))
    # wrap label onto two lines
    words, lines, cur = label.split(), [], ''
    for w in words:
        if d.textlength((cur + ' ' + w).strip(), font=fl) > tw: lines.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    lines.append(cur)
    for j, ln in enumerate(lines[:2]): d.text((x, y + th + 6 + j * 26), ln, fill=(50, 30, 30), font=fl)
sheet.save(out, quality=90)
print(out, f'{len(items)} tiles')
