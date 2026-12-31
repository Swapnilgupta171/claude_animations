"""Nudge (the mascot) as sprites, from the untouched rig (read only). Voice-independent: the player picks the
mouth from the visemes at play time, so a new voice needs no re-render.
D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/sprites.py   (or any python with Pillow + numpy)
-> ../assets/ghost/<state>_<mouth>.webp + ghost.json {state: [ax, ay, rig_scale]} (ax, ay = tail tip in the sprite)
   ../assets/ghost/x_<prop>.png + props in ghost.json['_props'] {name: [px, py, faces]} at rig scale 1."""
import json, os, sys
from pathlib import Path
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
OUT = F / 'assets' / 'ghost'; OUT.mkdir(parents=True, exist_ok=True)
RIG = F.parents[2] / 'mascot' / 'rig'
sys.path.insert(0, str(RIG)); os.chdir(RIG)
from rig import Rig
V = (0., .05)
STATES = {   # name: (rig scale, render_frame kwargs)
    'front':   (.5, dict(pose='front', eyes=dict(look=V))),
    'side':    (.5, dict(pose='curious', eyes=dict(look=(.85, -.55), brow=.6))),
    'skeptic': (.5, dict(pose='skeptical', eyes=dict(look=V, lid_u=.3, brow=(-.4, .9)))),
    'shock':   (.5, dict(pose='surprised', eyes=dict(look=(.7, -.6), brow=1.))),
    'shrug':   (.5, dict(pose='front', hands={'L': 'shrug', 'R': 'shrug'}, eyes=dict(look=V, brow=(.8, .2)))),
    'point':   (.5, dict(pose='front', hands={'L': 'relaxed', 'R': dict(shape='pointing', at=(1010, 560), rot=-40)}, eyes=dict(look=(.8, -.5), brow=.4))),
    'det':     (.5, dict(pose='thinking', costume=['fedora', 'magnifier'], eyes=dict(look=(.8, -.6), brow=(-.3, .7)))),
    'detv':    (.5, dict(pose='skeptical', costume=['fedora', 'magnifier'], eyes=dict(look=V, lid_u=.3, brow=(-.5, .9)))),
    # the big detective ending (body only: hands and magnifier are drawn by the player so they can move)
    'big':     (1.0, dict(pose='front', costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, eyes=dict(look=V, brow=(-.2, .5)))),
    'bigside': (1.0, dict(pose='front', costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, eyes=dict(look=(.8, .45), brow=(.3, .9)))),
    'bigsus':  (1.0, dict(pose='skeptical', costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, eyes=dict(look=V, lid_u=.42, brow=(-.6, .8)))),
}
MOUTHS = ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv']
ONLY = set(sys.argv[1:])
meta = json.loads((OUT / 'ghost.json').read_text()) if (OUT / 'ghost.json').exists() else {}
RR = {}
def rig(s):
    if s not in RR:
        R = Rig(scale=s); b = R.data['wardrobe']['beard']; b['w'] = 272; b['off'] = [2, 24]; b['mouth_hole'] = {'c': [0, 24], 'r': [44, 34]}
        RR[s] = R
    return RR[s]
for name, (sc, st) in STATES.items():
    if ONLY and name not in ONLY: continue
    R = rig(sc); ims, bbox = {}, None
    for m in MOUTHS + ['blink']:
        eyes = dict(st.get('eyes', {}))
        if m == 'blink': eyes['blink'] = 1.0
        im = R.render_frame(st['pose'], mouth='closed' if m == 'blink' else m, eyes=eyes, costume=st.get('costume'),
                            hands=st.get('hands'), t=0.0, idle=False)
        im = R.sticker(im, width=max(5, int(10 * sc))); ims[m] = im; b = im.getbbox()
        bbox = b if bbox is None else (min(bbox[0], b[0]), min(bbox[1], b[1]), max(bbox[2], b[2]), max(bbox[3], b[3]))
    bbox = (max(0, bbox[0] - 4), max(0, bbox[1] - 4), bbox[2] + 4, bbox[3] + 4)
    for m, im in ims.items(): im.crop(bbox).save(OUT / f'{name}_{m}.webp', 'WEBP', quality=90, method=5)
    ax, ay = R.canvas_to_stage(640, 1208)
    meta[name] = [round(ax - bbox[0], 1), round(ay - bbox[1], 1), sc]; print(name, meta[name], bbox, flush=True)
# props at rig scale 1 (canvas units = pixels): hands + the magnifier with its lens cut out
R = Rig(scale=1); L = RIG / 'layers'; pad = 14; props = {}
def save(n, im, piv, faces=None):
    c = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); c.paste(im, (pad, pad)); R.sticker(c, 11).save(OUT / f'x_{n}.png')
    props[n] = [piv[0] + pad, piv[1] + pad, faces]
for h in ('relaxed', 'grip', 'pointing', 'shrug'):
    H = R.data['hands'][h]; save(h, Image.open(L / H['img']).convert('RGBA'), H['grip'] if h == 'grip' else H['c'], H.get('faces', 'L'))
W = R.data['wardrobe']
im = Image.open(L / W['magnifier']['img']).convert('RGBA'); a = im.getchannel('A'); d = ImageDraw.Draw(a)
d.ellipse((163 - 121, 168 - 125, 163 + 120, 168 + 122), fill=0); im.putalpha(a)
c = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); c.paste(im, (pad, pad)); c.save(OUT / 'x_magnifier.png')
props['magnifier'] = [159 + pad, 461 + pad, None]
meta['_props'] = props
(OUT / 'ghost.json').write_text(json.dumps(meta, indent=1)); print('props', props)
