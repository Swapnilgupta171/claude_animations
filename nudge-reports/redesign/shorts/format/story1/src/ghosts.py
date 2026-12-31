"""Mascot stills for the Short 1 storyboard, rendered from the untouched rig (read only)."""
import json, sys
from pathlib import Path
from PIL import Image
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE.parent.parent.parent / 'mascot' / 'rig'))
from rig import Rig
DET = ['fedora', 'beard', 'magnifier']
SPEC = {
 'feed':    (.42, None), 'who': (1.0, None),
 'cinema':  (.50, dict(pose='front', mouth='closed', eyes=dict(look=(0, -.1), lid_u=.5, brow=-.5), hands={'L': 'none', 'R': 'none'}, t=.3)),
 'job':     (.36, dict(pose='aha', mouth='wide', eyes=dict(look=(.8, -.7), brow=.5), costume=['fedora', 'beard'], hands={'R': 'pointing', 'L': 'relaxed'}, t=.6)),
 'pay':     (.36, dict(pose='curious', mouth='O', eyes=dict(look=(.8, -.6), brow=.9), costume=DET, hands={'L': 'none', 'R': dict(shape='grip', at=(1010, 640))}, t=.4)),
 'crowd':   (.17, dict(pose='front', mouth='smile', eyes=dict(look='viewer'), costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, t=.2)),
 'peek':    (.40, dict(pose='surprised', mouth='O', eyes=dict(look=(.8, .4), brow=.9), costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, t=.4)),
 'close':   (1.75, dict(pose='front', mouth='small', eyes=dict(look='viewer', brow=(-.2, .9)), costume=['fedora', 'beard'], hands={'L': 'none', 'R': 'none'}, t=.4)),
 'bench':   (.50, dict(pose='skeptical', mouth='closed', eyes=dict(look=(.5, -.95), brow=(-.2, .8)), t=.4)),
 'brain':   (.42, dict(pose='reveal', mouth='wide', eyes=dict(look=(.7, -.9), brow=.6), t=.5)),
 'sneak':   (.42, dict(pose='whisper', mouth='smile', eyes=dict(look='viewer', brow=.5), costume=['cap'], t=.5)),
 'courier': (.66, dict(pose='neutral', mouth='smile', eyes=dict(look='viewer', brow=(.1, .8)), costume=['cap'], hands={'L': 'relaxed', 'R': 'fist'}, t=.6)),
}
out = HERE / 'assets' / 'ghost'
for k, (s, a) in SPEC.items():
    if a is None or (len(sys.argv) > 1 and k not in sys.argv[1:]): continue
    R = Rig(scale=s); b = R.data['wardrobe']['beard']; b['w'] = 290; b['off'] = [b['off'][0], b['off'][1] + 44]; im = R.sticker(R.render_frame(**a), width=max(4, 10 * s)); im.save(out / f'{k}.png'); print(k, im.size)
(out / 'ghosts.json').write_text(json.dumps({k: dict(ax=970 * s, ay=1538 * s, scale=s) for k, (s, a) in SPEC.items()}))
