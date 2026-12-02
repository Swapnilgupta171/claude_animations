"""usage: python -I montage.py <dir of tNN.NN.png> <out.jpg> [cols=7] [w=270]  -> one labelled contact sheet"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; W = int(sys.argv[4]) if len(sys.argv) > 4 else 270
fs = sorted(glob.glob(os.path.join(d, 't*.png')), key=lambda p: float(os.path.basename(p)[1:-4]))
ims = [Image.open(p).convert('RGB') for p in fs]; H = int(ims[0].height * W / ims[0].width); rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * W, rows * H), 'black'); g = ImageDraw.Draw(S)
for i, (p, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * W, (i // cols) * H; S.paste(im.resize((W, H)), (x, y)); g.rectangle([x, y, x + 58, y + 14], fill='black'); g.text((x + 3, y + 2), os.path.basename(p)[1:-4] + 's', fill='yellow')
S.save(out, quality=88); print(len(ims), 'frames ->', out)
