"""Mascot sprite set for the HTML preview (rig used read-only). python -B src/sprites.py
Each state = pose + costume (+hands/eyes); each gets 7 mouths + a blink. Output: ../assets/ghost/<state>_<mouth>.webp + ghost.json"""
import sys, json
from pathlib import Path
sys.dont_write_bytecode = True
RIG = r'D:\cluade-animations\nudge-reports\redesign\mascot\rig'
sys.path.insert(0, RIG)
import os; os.chdir(RIG)
from rig import Rig
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'ghost'; OUT.mkdir(parents=True, exist_ok=True)
SCALE = float(os.environ.get('GSCALE', '0.62'))
STATES = {
  'skeptic':  dict(pose='skeptical', costume='plain'),
  'front':    dict(pose='front', costume='plain', eyes=dict(look='viewer')),
  'whisper':  dict(pose='whisper', costume='plain'),
  'shock':    dict(pose='surprised', costume='plain'),
  'confused': dict(pose='confused', costume='plain'),
  'detect':   dict(pose='neutral', costume='detective'),
  'think':    dict(pose='thinking', costume=['fedora']),
  'cap':      dict(pose='curious', costume=['cap']),
  'magic':    dict(pose='aha', costume='magician'),
  'dj':       dict(pose='neutral', costume=['headphones']),
  'fan':      dict(pose='aha', costume=['scarf', 'foamfinger']),
  'brand':    dict(pose='whisper', costume=['sunglasses', 'bowtie']),
  'clipper':  dict(pose='skeptical', costume=['cap']),
  'point':    dict(pose='front', costume='plain', hands={'R': 'pointing'}, eyes=dict(look=(0.8, 0.1))),
}
MOUTHS = ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv']
R = Rig(scale=SCALE)
ONLY = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None
meta = json.load(open(OUT / 'ghost.json')) if ONLY else {}
for name, st in STATES.items():
    if ONLY and name not in ONLY: continue
    bbox = None; ims = {}
    for m in MOUTHS + ['blink']:
        eyes = dict(st.get('eyes', {}))
        if m == 'blink': eyes['blink'] = 1.0
        im = R.render_frame(st['pose'], mouth='closed' if m == 'blink' else m, eyes=eyes, costume=st.get('costume'),
                            hands=st.get('hands'), t=0.0, idle=False, sticker=True)
        ims[m] = im
        b = im.getbbox()
        bbox = b if bbox is None else (min(bbox[0], b[0]), min(bbox[1], b[1]), max(bbox[2], b[2]), max(bbox[3], b[3]))
    pad = 6
    bbox = (max(0, bbox[0]-pad), max(0, bbox[1]-pad), bbox[2]+pad, bbox[3]+pad)
    for m, im in ims.items():
        im.crop(bbox).save(OUT / f'{name}_{m}.webp', 'WEBP', quality=86, method=5)
    meta[name] = dict(w=bbox[2]-bbox[0], h=bbox[3]-bbox[1])
    print(name, meta[name], flush=True)
json.dump(meta, open(OUT / 'ghost.json', 'w'), indent=1)
