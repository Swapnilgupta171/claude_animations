# Run with D:\faceless-shorts-home\venv\Scripts\python.exe (has kokoro_onnx + scipy).
# Makes one wav per line + lines.json (start time, duration) + a 60 fps mouth-energy track per line.
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
import onnxruntime as rt
from kokoro_onnx import Kokoro

HERE = Path(__file__).parent
OUT = HERE / 'vo'; OUT.mkdir(exist_ok=True)
R = 'D:/faceless-shorts-home/kokoro/'
o = rt.SessionOptions(); o.intra_op_num_threads = 3
k = Kokoro.from_session(rt.InferenceSession(R + 'kokoro-v1.0.onnx', sess_options=o, providers=['CPUExecutionProvider']), R + 'voices-v1.0.bin')
SR = 24000
VOICE = 'am_fenrir'
# id, text, speed, start (s) in the timeline
LINES = [
    ('a1', 'You never played G T A six.', 1.0, 0.60),
    ('a2', 'You never watched Speed.', 1.0, 2.95),
    ('a3', 'So why is your feed... full of both?', 0.98, 5.00),
    ('b1', "Okay. Let's look closer.", 1.0, 8.35),
    ('b2', "Your feed shows you what everyone else can't stop watching.", 1.05, 10.0),
    ('c1', "But this? It wasn't an accident.", 0.92, 13.85),
    ('c2', "It's a clip.", 0.85, 16.35),
    ('c3', 'Want to see the trick?', 1.0, 18.25),
]
meta = []
for lid, text, speed, start in LINES:
    x = k.create(text, voice=VOICE, speed=speed, lang='en-us')[0]
    ix = np.where(abs(x) > .008)[0]; x = x[max(0, ix[0] - 240):ix[-1] + 600]
    x = x / max(.3, abs(x).max()) * .9
    wavfile.write(OUT / f'{lid}.wav', SR, (x * 32000).astype('int16'))
    # mouth track: per 1/30 s frame, rms energy and zero-crossing rate (bright = E/S sounds, dark = O/U)
    hop = SR // 30; n = len(x) // hop + 1
    rms, zcr = [], []
    for i in range(n):
        seg = x[i * hop:(i + 1) * hop]
        if len(seg) < 8: rms.append(0.0); zcr.append(0.0); continue
        rms.append(float(np.sqrt((seg ** 2).mean())))
        zcr.append(float((np.diff(np.sign(seg)) != 0).mean()))
    meta.append(dict(id=lid, text=text, start=start, dur=len(x) / SR, rms=rms, zcr=zcr))
    print(lid, round(len(x) / SR, 2), 'ends', round(start + len(x) / SR, 2))
json.dump(meta, open(HERE / 'lines.json', 'w'))
