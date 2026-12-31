"""Join the cloned-voice line clips (clone/wav/Lxx.wav) into data/narration.wav + data/lines.json,
the same files faceless-shorts/scripts/voice.py writes, so make.py can go on with --from words.
Lines inside one sentence get a short join; a sentence end gets the line's "gap" (or the script's default)."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

SR = 24000
P = Path(__file__).resolve().parent.parent
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
JOIN = 0.14


def load(p):
    sr, x = wavfile.read(p)
    x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(axis=1)
    if np.abs(x).max() > 1.5: x /= 32768.0
    if sr != SR: x = resample_poly(x, SR, sr)
    idx = np.where(np.abs(x) > 0.01 * np.abs(x).max() * 2)[0]
    if len(idx): x = x[max(0, idx[0] - int(.01 * SR)): idx[-1] + int(.05 * SR)]
    return x / (np.abs(x).max() + 1e-9)


out = [np.zeros(int(float(S.get('lead', 0.3)) * SR))]
t = len(out[0]) / SR
lines = []
for i, ln in enumerate(S['lines']):
    x = load(P / 'clone' / 'wav' / f'L{i:02d}.wav') * float(ln.get('vol', 1.0))
    lines.append({'i': i, 'text': ln['text'], 'start': round(t, 3), 'end': round(t + len(x) / SR, 3)})
    end = re.search(r'[.?!]["\')]*$', ln['text'].strip()) or i == len(S['lines']) - 1
    gap = float(ln.get('gap', S.get('gap', 0.35))) if end else JOIN
    out += [x, np.zeros(int(gap * SR))]
    t += (len(x) + int(gap * SR)) / SR
    print(f'{i:2d} {lines[-1]["start"]:6.2f}-{lines[-1]["end"]:6.2f}  {ln["text"]}')
out.append(np.zeros(int(float(S.get('outro', 1.8)) * SR)))
y = np.concatenate(out); y = y / (np.abs(y).max() + 1e-9) * 0.9
(P / 'data').mkdir(exist_ok=True)
wavfile.write(P / 'data' / 'narration.wav', SR, (y * 32767).astype(np.int16))
dur = len(y) / SR
(P / 'data' / 'lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': 'clone:ref_A', 'speed': 1.0, 'lines': lines}, indent=1))
print(f'narration.wav {dur:.2f} s')
