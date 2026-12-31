"""Put the Short on one clock. Rebuilds from ../voice/voice.json, so a new voice (ElevenLabs) needs only:
    timing.py -> build.py -> capture.py (cues) -> mix.py -> sheet.py
D:/faceless-shorts-home/venv/Scripts/python.exe -B src/timing.py  ->  ../assets/timeline.json, ../tmp/voice_track.wav

GAP = silence AFTER a line (seconds), PRE = silence BEFORE it. After s02 the four women speak in their own
voices (REEL below, times in the source reel, found with src/reel_words.py). Nothing else here needs the voice."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
V = json.load(open(F / 'voice' / 'voice.json', encoding='utf-8'))
SR = 44100
LEAD = .12                                  # the first frame is already the woman: start talking almost at once
PRE = {}
GAP = {'s01': .12, 's02': .55, 's03': .35, 's04': .2, 's05': .4, 's06': .4, 's07': .45, 's08': .5, 's09': .1, 's10': 1.7}
# the four women, each saying the shared line. [woman, reel_in, reel_out, start offset inside the clip block]
# W3 and W4 start together: same words, same rhythm, said at once.
REEL = [[1, 0.00, 2.10, 0.00], [2, 6.98, 8.88, 2.14], [3, 16.36, 18.56, 4.10], [4, 30.56, 32.82, 4.10]]
CLIP_TAIL = .28                             # after the last "hair", before s03
REEL_CUTS = [0.0, 6.4667, 15.6667, 29.7667, 43.6667]   # scene cuts in the reel (ffmpeg scene detect)


def load(path):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()


RW = json.load(open(F / 'tmp' / 'reel_words.json'))     # [[word, t0, t1]] in reel time
t, out, track, clip = LEAD, [], [], None
for v in V:
    t += PRE.get(v['id'], 0)
    a = load(v['wav'])
    out.append(dict(id=v['id'], text=v['text'], t0=round(t, 3), dur=round(len(a) / SR, 3),
                    words=[[w, round(t + a0, 3), round(t + a1, 3)] for w, a0, a1 in v['words']],
                    vis=[[round(t + a0, 3), round(t + a1, 3), m] for a0, a1, m in v['visemes']]))
    track.append((int(t * SR), a))
    t += len(a) / SR + GAP.get(v['id'], .3)
    if v['id'] == 's02':                    # the women's own sound
        c0 = t; segs = []
        for w, a0, a1, off in REEL:
            words = [[x, round(c0 + off + (b0 - a0), 3), round(c0 + off + (b1 - a0), 3)] for x, b0, b1 in RW if b0 >= a0 - .05 and b1 <= a1 + .1]
            segs.append(dict(w=w, src0=a0, src1=a1, t0=round(c0 + off, 3), t1=round(c0 + off + a1 - a0, 3), words=words))
        c1 = max(s['t1'] for s in segs)
        clip = dict(t0=round(c0, 3), t1=round(c1, 3), segs=segs, cuts=REEL_CUTS)
        t = c1 + CLIP_TAIL
total = round(t, 2)
buf = np.zeros(int(total * SR) + SR, np.float32)
for i, a in track: buf[i:i + len(a)] += a
(F / 'tmp').mkdir(exist_ok=True); (F / 'assets').mkdir(exist_ok=True)
from scipy.io import wavfile
wavfile.write(F / 'tmp' / 'voice_track.wav', SR, (np.clip(buf, -1, 1) * 32000).astype(np.int16))
json.dump(dict(total=total, lines=out, clip=clip), open(F / 'assets' / 'timeline.json', 'w'), indent=0)
for o in out: print(f"{o['id']} {o['t0']:6.2f} +{o['dur']:.2f}  {o['text']}")
print('clip', clip['t0'], '->', clip['t1'])
print('TOTAL', total)
