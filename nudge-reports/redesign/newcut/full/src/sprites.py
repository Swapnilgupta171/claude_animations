"""Ghost sprites for the full preview (rig used read-only). python -B src/sprites.py
Copies the approved states from ../long/assets/ghost, then renders the new ones the same way (same scale, sticker rim).
Output: ../assets/ghost/<state>_<mouth>.webp + ghost.json. No headphones (owner: accessories must fit)."""
import sys, json, os, shutil
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
OUT = F / 'assets' / 'ghost'; OUT.mkdir(parents=True, exist_ok=True)
SRC = F.parent / 'long' / 'assets' / 'ghost'
meta = json.load(open(SRC / 'ghost.json'))
meta.pop('dj', None)
for f in SRC.glob('*.webp'):
    if not f.name.startswith('dj_'): shutil.copy2(f, OUT / f.name)
RIG = r'D:\cluade-animations\nudge-reports\redesign\mascot\rig'
sys.path.insert(0, RIG); os.chdir(RIG)
from rig import Rig
NEW = {
    'host':    dict(pose='front', costume=['bowtie'], hands={'R': 'presenting'}, eyes=dict(look='viewer')),
    'tophat':  dict(pose='reveal', costume=['tophat']),
    'shrug':   dict(pose='front', costume='plain', hands={'L': 'shrug', 'R': 'shrug'}, eyes=dict(look='viewer')),
    'aha':     dict(pose='aha', costume='plain'),
    'curious': dict(pose='curious', costume='plain'),
    'flex':    dict(pose='front', costume='plain', hands={'R': 'fist'}, eyes=dict(look='viewer')),
    'mega':    dict(pose='neutral', costume=['megaphone']),
    'glasses': dict(pose='skeptical', costume=['sunglasses']),
}
MOUTHS = ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv']
R = Rig(scale=float(os.environ.get('GSCALE', '0.62')))
ONLY = set(sys.argv[1:])
for name, st in NEW.items():
    if ONLY and name not in ONLY: continue
    bbox, ims = None, {}
    for m in MOUTHS + ['blink']:
        eyes = dict(st.get('eyes', {}))
        if m == 'blink': eyes['blink'] = 1.0
        im = R.render_frame(st['pose'], mouth='closed' if m == 'blink' else m, eyes=eyes, costume=st.get('costume'),
                            hands=st.get('hands'), t=0.0, idle=False, sticker=True)
        ims[m] = im; b = im.getbbox()
        bbox = b if bbox is None else (min(bbox[0], b[0]), min(bbox[1], b[1]), max(bbox[2], b[2]), max(bbox[3], b[3]))
    bbox = (max(0, bbox[0] - 6), max(0, bbox[1] - 6), bbox[2] + 6, bbox[3] + 6)
    for m, im in ims.items(): im.crop(bbox).save(OUT / f'{name}_{m}.webp', 'WEBP', quality=86, method=5)
    meta[name] = dict(w=bbox[2] - bbox[0], h=bbox[3] - bbox[1]); print(name, meta[name], flush=True)
json.dump(meta, open(OUT / 'ghost.json', 'w'), indent=1)
