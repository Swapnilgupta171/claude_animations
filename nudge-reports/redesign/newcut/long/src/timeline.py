"""Place the voice lines on one clock. python -B src/timeline.py -> ../assets/timeline.json + ../tmp/voice_track.wav"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from lines import L, PRE
V = {v['id']: v for v in json.load(open(P/'voice3'/'visemes.json'))}
SR = 24000
t = 0.0; out = []; track = []
for id, txt, sp, gap, sec in L:
    t += PRE.get(id, 0)
    v = V[id]; sr, a = wavfile.read(v['wav']); assert sr == SR
    out.append(dict(id=id, sec=sec, t0=round(t, 3), dur=v['dur'],
                    words=[[w, round(t+a0, 3), round(t+a1, 3)] for w, a0, a1 in v['words']],
                    vis=[[round(t+a0, 3), round(t+a1, 3), m] for a0, a1, m in v['visemes']]))
    track.append((int(t*SR), a.astype(np.float32)/32768))
    t += v['dur'] + gap
total = round(t, 2)
buf = np.zeros(int(total*SR)+SR, np.float32)
for i, a in track: buf[i:i+len(a)] += a
wavfile.write(P/'tmp'/'voice_track3.wav', SR, (np.clip(buf, -1, 1)*32000).astype(np.int16))
json.dump(dict(total=total, lines=out), open(P/'assets'/'timeline3.json', 'w'))
for o in out: print(o['id'], o['sec'], f"{o['t0']:7.2f}", ' '.join(f"{w}@{a:.2f}" for w, a, b in o['words']))
print('TOTAL', total)
