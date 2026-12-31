"""Nudge sprites for this Short, from the untouched rig (read only). System python:  python -B src/sprites.py [state ...]
Writes assets/ghost/<state>_<mouth>.webp (7 mouths + blink, one shared crop per state), sp_<prop>.webp, ghost.json.
The preview swaps the mouth from the visemes in voice/voice.json, so a new voice needs no new sprites."""
import sys, json, os
from pathlib import Path
from multiprocessing import Pool
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
OUT = P / 'assets' / 'ghost'
RIG = Path(r'D:\cluade-animations\nudge-reports\redesign\mascot\rig')
sys.path.insert(0, str(RIG))
from rig import Rig
from PIL import Image, ImageDraw
DET = ['fedora', 'beard']
# state: rig scale, pose, costume, hands, eyes. Small presenter = .42 (FORMAT-SPEC), big = 1.1 (the proof's detective ending)
STATES = {
    'aha':    dict(scale=.42, pose='aha', eyes=dict(look=(.7, -.85), brow=.8)),
    'skep':   dict(scale=.42, pose='skeptical', eyes=dict(look=(.75, -.7), brow=(.1, .7), lid_u=.18)),
    'tophat': dict(scale=.42, pose='reveal', costume=['tophat'], eyes=dict(look='viewer', brow=(.6, .2))),
    'big':    dict(scale=1.0, pose='curious', eyes=dict(look=(.6, -.85), brow=(.3, 1.))),
    'detm':   dict(scale=.62, pose='curious', costume=['fedora', 'magnifier'], eyes=dict(look=(.85, -.6), brow=(.2, .9))),
    'det':    dict(scale=1.1, pose='front', costume=DET, hands={'L': 'none', 'R': 'none'}, eyes=dict(look=(0, .05), brow=(-.2, .5))),
    'detR':   dict(scale=1.1, pose='front', costume=DET, hands={'L': 'none', 'R': 'none'}, eyes=dict(look=(.85, -.3), brow=(.3, .9), lid_u=.1)),
}
MOUTHS = ['closed', 'mbp', 'small', 'wide', 'O', 'teeth', 'fv']
RR = {}
def rig(sc):
    if sc not in RR:
        R = Rig(scale=sc); b = R.data['wardrobe']['beard']; b['w'] = 272; b['off'] = [2, 24]; b['mouth_hole'] = {'c': [0, 24], 'r': [44, 34]}; RR[sc] = R
    return RR[sc]
def one(job):
    name, m = job; st = STATES[name]; R = rig(st['scale']); eyes = dict(st.get('eyes', {}))
    if m == 'blink': eyes['blink'] = 1.0
    im = R.render_frame(st['pose'], mouth='closed' if m == 'blink' else m, eyes=eyes, costume=st.get('costume', 'plain'), hands=st.get('hands'), t=0.0, idle=False)
    im = R.sticker(im, width=max(4, 10 * st['scale']))
    p = OUT / f'_{name}_{m}.png'; im.save(p); return name, m, im.getbbox()
def props():
    R = Rig(scale=1); L = RIG / 'layers'; pad = 14; m = {}
    def save(n, im, piv, rim=True):
        c = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); c.paste(im, (pad, pad)); (R.sticker(c, 11) if rim else c).save(OUT / f'sp_{n}.webp', 'WEBP', quality=90, method=5); m[n] = [piv[0] + pad, piv[1] + pad, 0]
    for h in ('relaxed', 'pointing', 'presenting', 'grip'):
        H = R.data['hands'][h]; save(h, Image.open(L / H['img']).convert('RGBA'), H['grip'] if h == 'grip' else H['c']); m[h][2] = H.get('faces', 'L')
    im = Image.open(L / R.data['wardrobe']['magnifier']['img']).convert('RGBA'); a = im.getchannel('A'); d = ImageDraw.Draw(a); d.ellipse((163 - 121, 168 - 125, 163 + 120, 168 + 122), fill=0); im.putalpha(a)
    save('magnifier', im, [159, 461], rim=False)
    return m
if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    pick = sys.argv[1:] or list(STATES)
    jobs = [(n, m) for n in pick for m in MOUTHS + ['blink']]
    with Pool(4) as pool: res = pool.map(one, jobs)
    jp = OUT / 'ghost.json'; meta = json.loads(jp.read_text()) if jp.exists() else {'states': {}}
    for n in pick:
        bbs = [b for name, m, b in res if name == n]; bb = (min(b[0] for b in bbs) - 4, min(b[1] for b in bbs) - 4, max(b[2] for b in bbs) + 4, max(b[3] for b in bbs) + 4)
        for m in MOUTHS + ['blink']:
            f = OUT / f'_{n}_{m}.png'; Image.open(f).crop(bb).save(OUT / f'{n}_{m}.webp', 'WEBP', quality=88, method=5); f.unlink()
        ax, ay = rig(STATES[n]['scale']).canvas_to_stage(640, 1208)
        meta['states'][n] = dict(scale=STATES[n]['scale'], w=bb[2] - bb[0], h=bb[3] - bb[1], ax=round(ax - bb[0], 1), ay=round(ay - bb[1], 1))
        print(n, meta['states'][n], flush=True)
    meta['sprites'] = props()
    jp.write_text(json.dumps(meta, indent=1))
