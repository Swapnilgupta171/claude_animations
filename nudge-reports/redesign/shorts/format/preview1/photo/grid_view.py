"""python photo/grid_view.py src x0 y0 x1 y1 outwidth out.jpg [step]  -> crop with a labelled grid in source pixels (for hand-tracing masks)"""
import sys
from PIL import Image, ImageDraw, ImageFont
src, x0, y0, x1, y1, ow, out = sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7]; step = int(sys.argv[8]) if len(sys.argv) > 8 else 100
im = Image.open(src).convert('RGB').crop((x0, y0, x1, y1)); k = ow/(x1-x0); im = im.resize((ow, round((y1-y0)*k)), Image.LANCZOS)
d = ImageDraw.Draw(im); F = ImageFont.truetype('arial.ttf', 14)
for x in range((x0//step+1)*step, x1, step):
    X = (x-x0)*k; d.line((X, 0, X, im.height), fill=(0, 255, 255) if x % (step*5) else (255, 0, 255), width=1); d.text((X+2, 2), str(x), font=F, fill=(255, 255, 0))
for y in range((y0//step+1)*step, y1, step):
    Y = (y-y0)*k; d.line((0, Y, im.width, Y), fill=(0, 255, 255) if y % (step*5) else (255, 0, 255), width=1); d.text((2, Y+2), str(y), font=F, fill=(255, 255, 0))
im.save(out, quality=88)
