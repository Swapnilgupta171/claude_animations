"""Render the still mascot images the look frames need, from the untouched rig (read only).
python src/ghosts.py  -> assets/ghost/<key>.png + ghosts.json"""
import json, sys
from pathlib import Path
HERE = Path(__file__).parent.parent
sys.path.insert(0, str(HERE.parent.parent / 'mascot' / 'rig'))
sys.dont_write_bytecode = True
from rig import Rig
SPEC = {  # key: scale, render_frame args
 'feed':    (.42, dict(pose='skeptical', mouth='small', eyes=dict(look=(.55, -.85), brow=.3), t=.4)),
 'factory': (.42, dict(pose='surprised', mouth='O', eyes=dict(look=(.8, -.5), brow=.8), t=.9)),
 'who':     (1.0, dict(pose='front', mouth='small', eyes=dict(look='viewer', brow=(.2, .9)), costume=['fedora', 'beard', 'magnifier'], hands={'R': dict(shape='grip', at=(985, 800)), 'L': 'relaxed'}, t=.3)),
 'road':    (.42, dict(pose='aha', mouth='wide', eyes=dict(look=(.85, -.7), brow=.6), t=.7)),
 'alleged': (.36, dict(pose='thinking', mouth='closed', eyes=dict(look=(.7, -.8), brow=.2), costume=['fedora', 'magnifier'], hands={'L': 'none'}, t=.2)),
}
out = HERE / 'assets' / 'ghost'; meta = {}
for k, (s, a) in SPEC.items():
    if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
    R = Rig(scale=s); b = R.data['wardrobe']['beard']; b['w'] = 290; b['off'] = [b['off'][0], b['off'][1] + 44]  # beard clears the eye
    im = R.sticker(R.render_frame(**a), width=max(5, 10 * s)); im.save(out / f'{k}.png')
p = out / 'ghosts.json'
for k, (s, a) in SPEC.items():
    R0 = (330 * s + 640 * s, 330 * s + 1208 * s); meta[k] = dict(ax=R0[0], ay=R0[1], scale=s)
p.write_text(json.dumps(meta)); print('ok')
