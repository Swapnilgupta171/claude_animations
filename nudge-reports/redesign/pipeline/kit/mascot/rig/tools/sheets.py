"""Contact sheets for checking the rig by eye.  python tools/sheets.py [which ...]
which: poses mouths eyes hands costumes props dark   (default: all)
Writes rig/sheets/*.png
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, str(Path(__file__).parents[1]))
from rig import Rig, POSES, MOUTHS, HANDS

RIG = Path(__file__).parents[1]
GEN = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\gen')
OUT = RIG / 'sheets'; OUT.mkdir(exist_ok=True)
BG = (236, 232, 222, 255)
try:
    FONT = ImageFont.truetype(str(GEN.parent / 'preview' / 'work' / 'fonts' / 'Inter-ExtraBold.otf'), 22)
except Exception:
    FONT = None


def grid(tiles, cols, labels=None, bg=BG, crop=None):
    tw, th = tiles[0].size
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGBA', (tw * cols, (th + 30) * rows), bg)
    d = ImageDraw.Draw(sheet)
    for i, t in enumerate(tiles):
        x, y = (i % cols) * tw, (i // cols) * (th + 30)
        sheet.alpha_composite(t, (x, y + 30))
        if labels: d.text((x + 8, y + 4), labels[i], fill=(20, 20, 20, 255), font=FONT)
    return sheet


def tile(R, im, box=None, bg=BG):
    """crop the stage to a canvas box (x0, y0, x1, y1) and put on bg"""
    if box:
        a = R.canvas_to_stage(box[0], box[1]); b = R.canvas_to_stage(box[2], box[3])
        im = im.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1])))
    t = Image.new('RGBA', im.size, bg); t.alpha_composite(im); return t


def poses(R):
    tiles, labels = [], []
    for p in POSES:
        if p == 'front':
            continue
        src = R.data['poses'][p]['src']
        o = Image.open(GEN.parent / src).convert('RGBA')
        o = o.resize((int(o.width * R.s), int(o.height * R.s)), Image.LANCZOS)
        st = Image.new('RGBA', R.size, (0, 0, 0, 0))
        X, Y = R.canvas_to_stage(0, 0); st.alpha_composite(o, (int(X), int(Y)))
        box = (180, 0, 1110, 1230)
        tiles += [tile(R, st, box), tile(R, R.render_frame(p, idle=False), box)]
        labels += [f'{p} original', f'{p} rig']
    tiles.append(tile(R, R.render_frame('front', idle=False), box)); labels.append('front (new) rig')
    grid(tiles, 6, labels).save(OUT / 'poses_vs_original.png')


def mouths(R):
    tiles, labels = [], []
    box = (560, 520, 940, 820)
    for p in ('neutral', 'front', 'aha'):
        for m in MOUTHS:
            tiles.append(tile(R, R.render_frame(p, mouth=m, idle=False, eyes=dict(look='viewer')), box)); labels.append(f'{p}:{m}')
    grid(tiles, 10, labels).save(OUT / 'mouths_on_face.png')


def eyes(R):
    tiles, labels = [], []
    box = (440, 380, 980, 760)
    states = [('default', {}), ('viewer', dict(look='viewer')), ('left', dict(look=(-1, 0))), ('right', dict(look=(1, 0))),
              ('up', dict(look=(0, -1))), ('down', dict(look=(0, 1))), ('at card R', dict(look={'at': (1500, 450)})),
              ('blink .5', dict(blink=0.5, look='viewer')), ('blink 1', dict(blink=1.0)), ('squint', dict(squint=1, look='viewer')),
              ('brow up', dict(brow=1, look='viewer')), ('brow down', dict(brow=-1, look='viewer'))]
    for p in ('neutral', 'skeptical', 'surprised', 'front'):
        for n, e in states:
            tiles.append(tile(R, R.render_frame(p, eyes=e, idle=False), box)); labels.append(f'{p}:{n}')
    grid(tiles, 12, labels).save(OUT / 'eyes.png')


def hands(R):
    tiles, labels = [], []
    box = (150, 560, 1130, 1120)
    for h in HANDS:
        tiles.append(tile(R, R.render_frame('neutral', hands={'L': h, 'R': h}, idle=False), box)); labels.append(h)
    grid(tiles, 4, labels).save(OUT / 'hands.png')
    # dark background readability
    dark = (30, 28, 36, 255)
    tiles = [tile(R, R.render_frame(p, idle=False), (180, 0, 1110, 1230), bg=dark) for p in ('neutral', 'aha', 'thinking', 'whisper')]
    tiles += [tile(R, R.render_frame(p, idle=False, sticker=True), (180, 0, 1110, 1230), bg=dark) for p in ('neutral', 'aha', 'thinking', 'whisper')]
    grid(tiles, 4, ['dark'] * 4 + ['dark + sticker'] * 4, bg=(90, 90, 90, 255)).save(OUT / 'dark_bg.png')


def costumes(R):
    tiles, labels = [], []
    box = (-330, -330, 1584, 1300)
    for k in R.data['wardrobe']:
        tiles.append(tile(R, R.render_frame('neutral', mouth='small', costume=[k], idle=False), box)); labels.append(k)
    grid(tiles, 4, labels).save(OUT / 'wardrobe_each.png')
    tiles, labels = [], []
    for o in R.data['outfits']:
        for p in ('neutral', 'aha'):
            tiles.append(tile(R, R.render_frame(p, mouth='wide', costume=o, idle=False), box)); labels.append(f'{o} / {p}')
    grid(tiles, 6, labels).save(OUT / 'outfits.png')
    tiles, labels = [], []
    for h in ('fedora', 'tophat', 'cap', 'sunhat', 'headphones'):
        for p in ('neutral', 'surprised', 'thinking', 'reveal'):
            tiles.append(tile(R, R.render_frame(p, costume=[h], idle=False), (0, -330, 1254, 900))); labels.append(f'{h}/{p}')
    grid(tiles, 8, labels).save(OUT / 'hats_on_poses.png')


def small(R_unused=None):
    """Readability at presenter sizes, at 1:1 pixels (what a 1080p viewer sees)."""
    from rig import Presenter
    rows = []
    shapes = ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv', 'smile']
    for hf in (0.15, 0.20, 0.25, 0.30):
        pr = Presenter(height=hf)
        R = Rig(scale=pr.rig_scale)
        tiles = []
        for m in shapes:
            im = R.render_frame('neutral', mouth=m, eyes=dict(look='viewer'), idle=False)
            bg = Image.new('RGBA', im.size, (96, 104, 112, 255))   # footage-ish mid grey-blue
            bg.alpha_composite(R.sticker(im, width=max(3, 9 * R.s)))
            a = R.canvas_to_stage(150, 0); b = R.canvas_to_stage(1130, 1230)
            tiles.append(bg.crop((int(a[0]), int(a[1]), int(b[0]), int(b[1]))))
        tw, th = tiles[0].size
        row = Image.new('RGBA', (tw * len(tiles), th + 22), (60, 60, 60, 255))
        d = ImageDraw.Draw(row)
        d.text((4, 2), f'{int(hf*100)}% of 1080 = {int(hf*1080)} px tall ; mouths: ' + ' '.join(shapes), fill=(255, 255, 255, 255))
        for i, t in enumerate(tiles): row.alpha_composite(t, (i * tw, 22))
        rows.append(row)
    W = max(r.width for r in rows); H = sum(r.height for r in rows)
    sheet = Image.new('RGBA', (W, H), (60, 60, 60, 255)); y = 0
    for r in rows: sheet.alpha_composite(r, (0, y)); y += r.height
    sheet.save(OUT / 'small_sizes_1to1.png')


if __name__ == '__main__':
    which = sys.argv[1:] or ['poses', 'mouths', 'eyes', 'hands', 'costumes']
    R = Rig(scale=0.4)
    for w in which:
        globals()[w](R); print('sheet', w)
