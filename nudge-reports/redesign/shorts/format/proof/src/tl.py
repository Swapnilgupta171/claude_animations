"""Timeline: places the voice, writes assets/voice.wav + timeline.json (words + visemes in absolute seconds)."""
import sys, json, re, numpy as np
from pathlib import Path
from scipy.io import wavfile
sys.path.insert(0, r'D:\cluade-animations\nudge-reports\redesign\mascot\rig')
import lipsync as LS
from kokoro_onnx.tokenizer import Tokenizer
P = Path(__file__).resolve().parent.parent
tok = Tokenizer(); phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w), 'en-us')
END = 14.2
# id, place at, src from, src to, words (hand-checked against the 50 ms loudness envelope, seconds in the source file)
L = [('l1', .35, 0, None, [('You',.04,.15),('never',.15,.48),('searched',.5,.84),('for',.88,1.0),('him',1.02,1.24)]),
     ('l2', 2.50, 0, .52, [('He',.08,.2),('is',.21,.48)]),
     ('l2', 3.17, .52, None, [('in',.53,.6),('your',.6,.7),('feed',.74,1.02),('anyway',1.04,1.46)]),
     ('l3', 5.35, 0, None, [('One',.05,.33),('stream',.36,.84)]),
     ('l4', 7.45, 0, .53, [('Hundreds',.05,.5)]),
     ('l4', 8.25, .53, None, [('of',.57,.7),('little',.73,.88),('clips',.92,1.36)]),
     ('l5', 10.40, 0, None, [('So',.08,.52)]),
     ('l6', 11.55, 0, None, [('who',.06,.2),('is',.2,.32),('cutting',.4,.72),('them',.74,1.02)])]
v = np.zeros(int(48000*END)); words = []; vis = []
for id, t, a, b, W in L:
    sr, x = wavfile.read(P/'vo'/f'{id}.wav'); x = x/32768; x = np.interp(np.arange(0, len(x), .5), np.arange(len(x)), x)
    b = b or len(x)/48000; x = x[int(a*48000):int(b*48000)].copy(); n = 480; x[:n] *= np.linspace(0,1,n); x[-n:] *= np.linspace(1,0,n)
    i = int(t*48000); v[i:i+len(x)] += x
    W = [(w, s-a, e-a) for w, s, e in W]
    words += [[w, round(t+s,3), round(t+e,3)] for w, s, e in W]; vis += [[round(t+s,3), round(t+e,3), m] for s, e, m in LS.visemes_for(W, phon, b-a)]
wavfile.write(P/'assets'/'voice.wav', 48000, (v*32000).astype('int16'))
json.dump(dict(end=END, words=words, visemes=vis), open(P/'timeline.json','w')); print(words)
