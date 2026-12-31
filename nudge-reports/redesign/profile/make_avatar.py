from PIL import Image, ImageDraw
src = Image.open('mascot/gen/A-master/master.png').convert('RGBA')
print('mode/extrema', src.size, src.getchannel('A').getextrema())
if src.getchannel('A').getextrema()[0] == 255:          # opaque white backdrop: clear it from the corners
    for xy in [(0, 0), (src.width - 1, 0), (0, src.height - 1), (src.width - 1, src.height - 1)]:
        ImageDraw.floodfill(src, xy, (0, 0, 0, 0), thresh=40)
ghost = src.crop(src.getchannel('A').getbbox())
S = 1080
for name, bg, dot in [('red', '#e8382e', '#cf2b22'), ('yellow', '#ffd43b', '#f2c21c')]:
    im = Image.new('RGBA', (S, S), bg); d = ImageDraw.Draw(im)
    for row, y in enumerate(range(0, S + 40, 40)):      # comic halftone, as in the Shorts look
        for x in range(0, S + 40, 40):
            d.ellipse([x + 20 * (row % 2) - 7, y - 7, x + 20 * (row % 2) + 7, y + 7], fill=dot)
    h = int(S * .80); w = round(ghost.width * h / ghost.height)   # stays inside the circle crop
    im.alpha_composite(ghost.resize((w, h), Image.LANCZOS), ((S - w) // 2, (S - h) // 2))
    im.convert('RGB').save(f'profile/avatar-{name}.png')
