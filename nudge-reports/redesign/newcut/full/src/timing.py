"""Put every voice line on one clock. Rebuilds from ../voice/voice.json, so a new voice only needs this + mix.py.
python -B src/timing.py  ->  ../assets/timeline.json, ../tmp/voice_track.wav
Gaps are the director's: GAP = silence AFTER a line, PRE = silence BEFORE it. The three quiz timers are GAP holds."""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
V = json.load(open(F / 'voice' / 'voice.json', encoding='utf-8'))
PRE = {'l01': 2.3}                     # the real clip plays alone with its own sound first (approved cold open)
TAIL = 2.6                             # after the last line: the wink, then black
TIMER = 3.35                           # the 3-second quiz timer + a breath
GAP = {
    # 0 cold open (the approved preview's gaps)
    'l01': 1.0, 'l02': .75, 'l03': .6, 'l04': .4, 'l05': 1.25, 'l06': .2, 'l07': .25, 'l08': .25, 'l09': .5,
    'l10': .2, 'l11': .4, 'l12': .8,
    # 1 click confirmation
    'l13': .6, 'l14': .25, 'l15': .3, 'l16': .3, 'l17': .25, 'l18': .55,
    # 2 how it got to you
    'l19': .2, 'l20': .15, 'l21': .35, 'l22': .2, 'l23': .3, 'l24': .45, 'l24a': .35, 'l24b': .3, 'l24c': .6,
    'l25': .5, 'l26': .25, 'l27': .2, 'l28': .45, 'l29': .2, 'l30': .55, 'l31': .5, 'l32': .4, 'l33': .85,
    # 3 why it keeps landing
    'l34': .45, 'l35': .35, 'l35a': .3, 'l35b': .45, 'l36': .2, 'l37': .3, 'l38': .65, 'l39': .25, 'l40': .5,
    'l41': .2, 'l42': .3, 'l43': .45, 'l44': .35, 'l45': .25, 'l46': .75, 'l47': .3, 'l48': .3, 'l49': .6, 'l50': .85,
    # 4 the turn
    'l51': .3, 'l52': .25, 'l53': .2, 'l54': .2, 'l55': .3, 'l56': .3, 'l56a': .5, 'l57': .3, 'l58': .45,
    'l59': .6, 'l60': .2, 'l61': .4, 'l62': .6,
    # 5 the test
    'l63': .2, 'l64': .5, 'l65': .25, 'l66': .3, 'l67': TIMER, 'l68': .3, 'l69': .25, 'l70': .3, 'l71': .3, 'l72': .75,
    'l73': .2, 'l74': .3, 'l75': .3, 'l76': TIMER, 'l77': .4, 'l78': .3, 'l79': .3, 'l80': .4, 'l81': .75,
    'l82': .3, 'l83': .25, 'l84': .2, 'l85': .3, 'l86': TIMER + .25, 'l87': .55, 'l88': .3, 'l89': .4, 'l90': .3,
    'l91': .3, 'l93': .3, 'l94': .45, 'l95': .85,
    # 6 back to your feed
    'l96': .3, 'l96a': .3, 'l96b': .45, 'l97': .4, 'l98': .25, 'l99': .45, 'l100': .4, 'l101': .3, 'l102': .3,
    'l103': .4, 'l104': .85,
    # 7 the question
    'l105': .35, 'l106': .5, 'l107': .75, 'l108': TAIL,
}
SR = 24000
t, out, track = 0.0, [], []
for v in V:
    t += PRE.get(v['id'], 0)
    sr, a = wavfile.read(v['wav']); assert sr == SR, (v['id'], sr)
    out.append(dict(id=v['id'], sec=v['section'], t0=round(t, 3), dur=v['dur'],
                    words=[[w, round(t + a0, 3), round(t + a1, 3)] for w, a0, a1 in v['words']],
                    vis=[[round(t + a0, 3), round(t + a1, 3), m] for a0, a1, m in v['visemes']]))
    track.append((int(t * SR), a.astype(np.float32) / 32768))
    t += v['dur'] + GAP.get(v['id'], .3)
total = round(t, 2)
buf = np.zeros(int(total * SR) + SR, np.float32)
for i, a in track: buf[i:i + len(a)] += a
(F / 'tmp').mkdir(exist_ok=True); (F / 'assets').mkdir(exist_ok=True)
wavfile.write(F / 'tmp' / 'voice_track.wav', SR, (np.clip(buf, -1, 1) * 32000).astype(np.int16))
json.dump(dict(total=total, lines=out), open(F / 'assets' / 'timeline.json', 'w'))
secs = {}
for o in out: secs.setdefault(o['sec'], o['t0'])
for k, v in secs.items(): print(f'{k:9s} {int(v // 60)}:{v % 60:05.2f}')
print('lines', len(out), 'TOTAL', total, f'({int(total // 60)}:{total % 60:04.1f})')
