"""Places the voice, aligns words, writes assets/voice.wav + timeline.json (all times absolute seconds)."""
import sys, json, re, numpy as np
sys.dont_write_bytecode = True
from pathlib import Path
from scipy.io import wavfile
sys.path.insert(0, r'D:\cluade-animations\nudge-reports\redesign\mascot\rig'); sys.path.insert(0, str(Path(__file__).parent))
import lipsync as LS
from kokoro_onnx.tokenizer import Tokenizer
from voice import L
P = Path(__file__).resolve().parent.parent
TXT = {i: t for i, t, s, v in L}; SAY = {i: s or t for i, t, s, v in L}
tok = Tokenizer(); ph = lambda w: tok.phonemize(re.sub(r"[^A-Za-z' ]", '', w), 'en-us')
# line -> silence after it. The script's "(beat)" marks are the long ones.
GAP = dict(a1=.24, a2=.36, b1=.26, b2=.16, b3=.36, c1=.24, c2=.2, c3=.1, c4=.36, d1=.28, d2=.26, d3=.4, e1=.26, e2=.24, e3=.5,
           f1=.8, f2=.26, f3=.3, f4=.42, f6=.5, g1=.75, g2=1.5)
SHOTS = [('s01','a1'),('s02','a2'),('s03','b1'),('s04','b2 b3'),('s05','c1'),('s06','c2'),('s07','c3 c4'),('s08','d1 d2'),('s09','d3'),('s10','e1 e2'),
         ('s11','e3'),('s12','f1'),('s13','f2'),('s14','f3'),('s15','f4 f6'),('s16','g1'),('s17','g2')]
SPOKEN = {'IShowSpeed.': 'I Show Speed', 'MrBeast?': 'Mister Beast', 'Digiday': 'Didji day'}
def weight(w): return sum(u[2] for u in LS.phone_units(ph(SPOKEN.get(w, w)))) or 1
def align(id):
    """Loudness decides where speech is; phoneme weights share it out; whisper settles which word a pause follows."""
    sr, x = wavfile.read(P/'vo'/f'{id}.wav'); x = x/32768; n = 240
    if id == 'f4': c = int(1.13*sr); x = np.concatenate([x[:c], np.zeros(int(.24*sr)), x[c:]])      # a held beat before the "huh"
    e = np.sqrt(np.convolve(x**2, np.ones(480)/480, 'same'))[::n]; loud = e > .012
    runs = []; i = 0
    while i < len(loud):                       # voiced runs, split only at silences of 0.13 s or more
        if loud[i]:
            j = i
            while j < len(loud) and loud[j:j+13].any(): j += 1
            runs.append([i*.01, j*.01]); i = j
        else: i += 1
    runs = [r for r in runs if r[1]-r[0] > .05]
    W = TXT[id].split(); wt = [weight(w) for w in W]
    # breaks go after words with punctuation when the counts agree, else nearest by weight
    k = len(runs)-1; cand = [i for i, w in enumerate(W[:-1]) if re.search(r'[,.?!]$', w)]
    if len(cand) != k:
        tot = sum(r[1]-r[0] for r in runs); cum = np.cumsum(wt)/sum(wt); acc = 0; cand = []
        for r in runs[:-1]:
            acc += (r[1]-r[0])/tot; cand.append(int(np.argmin(abs(cum[:-1]-acc))))
        if len(set(cand)) != k: runs = [[runs[0][0], runs[-1][1]]]; cand = []
    out = []; a = 0
    for r, c in zip(runs, cand+[len(W)-1]):
        g = wt[a:c+1]; g = g[:]; g[-1] *= 1.35            # phrase-final lengthening
        t = r[0]
        for w, q in zip(W[a:c+1], g): d = (r[1]-r[0])*q/sum(g); out.append([w, t, t+d]); t += d
        a = c+1
    return x, len(x)/sr, out, runs
END = 0; t = .12; pos = {}; words = []; vis = []; chunks = []
for id, *_ in L:
    x, dur, W, runs = align(id); on, off = runs[0][0], runs[-1][1]
    s0 = t - on                                          # `t` is when sound should start
    pos[id] = (t, t + off - on); chunks.append((s0, x))
    words += [dict(w=w, t0=round(s0+a, 3), t1=round(s0+b, 3), line=id) for w, a, b in W]
    vis += [[round(s0+a, 3), round(s0+b, 3), m] for a, b, m in LS.visemes_for([tuple(w) for w in W], lambda w: ph(SPOKEN.get(w, w)), dur) if m != 'closed']
    print(id, round(t, 2), f'{dur:.2f}', [f'{a:.2f}-{b:.2f}' for a, b in runs], ' '.join(f'{w}:{a:.2f}' for w, a, b in W))
    t += off - on + GAP[id]
END = round(t, 2); v = np.zeros(int(48000*END)+48000)
for s, x in chunks:
    y = np.interp(np.arange(0, len(x), .5), np.arange(len(x)), x); i = int(s*48000); o = max(0, -i); v[i+o:i+len(y)] += y[o:]
wavfile.write(P/'assets'/'voice.wav', 48000, (np.clip(v[:int(48000*END)], -1, 1)*32000).astype('int16'))
shots = []
for i, (s, ls) in enumerate(SHOTS): shots.append(dict(id=s, lines=ls.split(), t0=0 if i == 0 else round(round((pos[ls.split()[0]][0]-.07)*30)/30, 4)))
for a, b in zip(shots, shots[1:]+[dict(t0=END)]): a['d'] = round(b['t0']-a['t0'], 4)
for s in shots: s['words'] = [[w['w'], round(w['t0']-s['t0'], 2), round(w['t1']-s['t0'], 2)] for w in words if w['line'] in s['lines']]
json.dump(dict(fps=30, end=END, note='shots[].words are seconds from the start of that shot', shots=shots, words=words, visemes=vis), open(P/'timeline.json', 'w'), indent=0)
print('END', END); [print(s['id'], s['t0'], s['d']) for s in shots]
