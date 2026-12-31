"""Build step 2: draw the talking-mouth set as clean vector shapes in the character's ink style
(flat cream shapes cut into the black face void, ink detail lines, tapered crescent ends), and
save them as transparent PNGs.

  layers/mouths/3q/<shape>.png     for the 3/4 face (tilted, far corner compressed)
  layers/mouths/front/<shape>.png  for straight-to-camera address (symmetric)

Every PNG is SIZE x SIZE with the mouth's pivot (centre of the lip line) in the middle.
Units: 1 unit = 1 canvas px of the 1254 art; drawn at SS x for anti-aliasing and stored at STORE x.
"""
import math, json
from pathlib import Path
from PIL import Image, ImageDraw

RIG = Path(__file__).parents[1]
OUT = RIG / 'layers' / 'mouths'
CREAM = (255, 243, 228, 255)      # eye/mouth cream measured from the art (slightly lighter than the hood)
INK = (0, 0, 0, 255)
STORE = 2                          # stored at 2x canvas resolution
SS = 4                             # extra supersampling while drawing
SIZE = 160                         # units, square box
SHAPES = ['closed', 'mbp', 'small', 'wide', 'O', 'smile', 'frown', 'teeth', 'fv']


def lerp(a, b, t):
    return a + (b - a) * t


def crescent(w, sag_low, sag_high, n=48, bias=0.0):
    """Lens/crescent between two parabola-ish arcs through the same corners (±w/2, 0).
    sag_* > 0 bends downward (smile). bias shifts the deepest point sideways (-1..1)."""
    pts = []
    for i in range(n + 1):
        u = -1 + 2 * i / n
        k = (1 - u * u) * (1 + bias * u * 0.5)
        pts.append((u * w / 2, sag_low * k))
    for i in range(n + 1):
        u = 1 - 2 * i / n
        k = (1 - u * u) * (1 + bias * u * 0.5)
        pts.append((u * w / 2, sag_high * k))
    return pts


def dshape(w, top_sag, depth, n=60, squash=0.0):
    """Rubber-hose 'D' open mouth: gently curved top lip, deep round bottom."""
    pts = []
    for i in range(n + 1):  # top edge, left -> right
        u = -1 + 2 * i / n
        pts.append((u * w / 2, top_sag * (1 - u * u)))
    for i in range(1, n):  # bottom, right -> left (superellipse for a fuller belly)
        a = math.pi * i / n
        c, s = math.cos(a), math.sin(a)
        x = w / 2 * math.copysign(abs(c) ** (1 - squash), c)
        y = depth * s ** (1 - squash * 0.5)
        pts.append((x, top_sag * (1 - (x / (w / 2)) ** 2) + y))
    return pts


def ellipse(cx, cy, rx, ry, n=64):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def arc_line(w, sag, y0=0.0, n=32):
    return [(-w / 2 + w * i / n, y0 + sag * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]


def shape_parts(name):
    """Returns list of (kind, points, extra). kind: 'fill' cream polygon | 'ink' polygon | 'line' ink stroke (width)."""
    P = []
    if name == 'closed':          # resting closed mouth: slim smile crescent
        P.append(('fill', crescent(70, 13, 6), None))
    elif name == 'mbp':           # lips pressed together: flat, a little wider, corner tucks
        P.append(('fill', crescent(64, 5, -0.5), None))
        for sx in (-1, 1):   # little cheek tucks outside the corners: ')' and '('
            P.append(('cline', [(sx * (34 + 2.5 * math.sin(math.pi * i / 8)), -5 + 10 * i / 8) for i in range(9)], 2.6))
    elif name == 'small':         # small open (most consonants, schwa)
        P.append(('fill', dshape(46, 4, 22), None))
    elif name == 'wide':          # wide open (AA, AE, AY)
        P.append(('fill', dshape(74, 6, 54, squash=0.15), None))
        P.append(('line', [(x, y + 42) for x, y in arc_line(90, -9)], 3.4))   # tongue line, wall to wall
    elif name == 'O':             # rounded (OH, OO, W)
        P.append(('fill', ellipse(0, 14, 20, 26), None))
    elif name == 'smile':         # big grin (rest/happy)
        P.append(('fill', crescent(86, 40, 12, bias=0.25), None))
    elif name == 'frown':         # sour / unimpressed
        P.append(('fill', [(x, y + 10) for x, y in crescent(58, -9, -17)], None))
    elif name == 'teeth':         # EE, S, T, CH: clenched teeth grin
        P.append(('fill', dshape(70, 3, 24, squash=0.35), None))
        P.append(('line', [(x * 0.86, y + 12.5) for x, y in arc_line(70, 3)], 3.0))
    elif name == 'fv':            # F, V: top teeth on the lower lip
        P.append(('fill', crescent(58, 11, 1.5), None))                       # top teeth
        P.append(('fill', [(x, y + 10) for x, y in crescent(46, 9, 4.5)], None))  # lower lip under them
    return P


def render(name, view):
    S = SS * STORE
    W = SIZE * S
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ink = Image.new('L', (W, W), 0)
    di = ImageDraw.Draw(ink)
    tilt = -7 if view == '3q' else 0          # degrees, matches the rest mouths' slope (right corner up)
    far = 0.86 if view == '3q' else 1.0       # screen-right half is the far side of the 3/4 face
    ca, sa = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))

    def tf(pts, off=None):
        out = []
        ox, oy, rot = (off or (0, 0, 0))
        cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        for x, y in pts:
            if rot:
                x, y = x * cr - y * sr, x * sr + y * cr
            x, y = x + ox, y + oy
            if x > 0: x *= far
            X = x * ca - y * sa; Y = x * sa + y * ca
            out.append(((X + SIZE / 2) * S, (Y + SIZE / 2 - 8) * S))
        return out
    for kind, pts, extra in shape_parts(name):
        if kind == 'fill':
            d.polygon(tf(pts, extra), fill=CREAM)
        elif kind == 'ink':
            di.polygon(tf(pts, extra), fill=255)
        elif kind in ('line', 'cline'):
            q = tf(pts)
            wpx = int(extra * S)
            dd, col = (di, 255) if kind == 'line' else (d, CREAM)
            dd.line(q, fill=col, width=wpx, joint='curve')
            for p in (q[0], q[-1]):
                r = wpx / 2; dd.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=col)
    # ink only inside the cream, so the layer also works over a beard hole or a plate
    from PIL import ImageChops
    a = im.getchannel('A')
    inkm = ImageChops.multiply(ink, a)
    black = Image.new('RGBA', (W, W), INK)
    im.paste(black, (0, 0), inkm)
    im.putalpha(a)
    return im.resize((SIZE * STORE, SIZE * STORE), Image.LANCZOS)


def main():
    meta = dict(store_scale=STORE, size_units=SIZE, pivot=[SIZE / 2, SIZE / 2 - 8], shapes=SHAPES, views=['3q', 'front'])
    for view in ('3q', 'front'):
        (OUT / view).mkdir(parents=True, exist_ok=True)
        for s in SHAPES:
            render(s, view).save(OUT / view / f'{s}.png')
    json.dump(meta, open(OUT / 'mouths.json', 'w'), indent=1)
    # contact sheet on the black void
    cell = 200
    sheet = Image.new('RGBA', (cell * len(SHAPES), cell * 2 + 30), (0, 0, 0, 255))
    d = ImageDraw.Draw(sheet)
    for r, view in enumerate(('3q', 'front')):
        for i, s in enumerate(SHAPES):
            im = Image.open(OUT / view / f'{s}.png')
            im = im.resize((cell, cell), Image.LANCZOS)
            sheet.alpha_composite(im, (i * cell, r * cell))
            if r == 0: d.text((i * cell + 8, cell * 2 + 8), s, fill=(255, 200, 80, 255))
    sheet.save(RIG / 'sheets' / 'mouths_raw.png')
    print('ok')


if __name__ == '__main__':
    main()
