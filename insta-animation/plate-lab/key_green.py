"""Cut a figure out of a flat chroma-green background -> transparent PNG with a soft paper drop shadow, cropped.

  python key_green.py in.png out.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
spill = g - np.maximum(r, b)                       # how much greener than the other channels
alpha = 1 - np.clip((spill - 18) / (70 - 18), 0, 1)  # >70 = background, <18 = figure
# despill: pull green down to the larger of red/blue so edges don't glow green
a[..., 1] = np.where(spill > 0, np.maximum(r, b) + np.minimum(spill, 0) , g)
m = Image.fromarray((alpha * 255).astype(np.uint8), 'L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
fig = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB').convert('RGBA'); fig.putalpha(m)
# soft drop shadow like the engine's paper sheets
pad = 40
canvas = Image.new('RGBA', (fig.width + 2 * pad, fig.height + 2 * pad), (0, 0, 0, 0))
sh = Image.new('L', canvas.size, 0); sh.paste(m.point(lambda v: int(v * 0.42)), (pad + 10, pad + 14))
sh = sh.filter(ImageFilter.GaussianBlur(14))
canvas.paste((18, 14, 24, 255), (0, 0), sh)
canvas.alpha_composite(fig, (pad, pad))
bbox = canvas.getbbox()
canvas.crop(bbox).save(dst)
print('keyed', dst, canvas.crop(bbox).size)
