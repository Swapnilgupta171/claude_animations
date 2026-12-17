import sys, wave, numpy as np
from pathlib import Path
from kokoro_onnx import Kokoro
K = Path.home() / '.faceless-shorts' / 'kokoro'
k = Kokoro(str(K / 'kokoro-v1.0.onnx'), str(K / 'voices-v1.0.bin'))
print('available:', ' '.join(sorted(v for v in k.get_voices() if v[:2] in ('af', 'bf'))))
lines = ["You bring up what they did. Ten minutes later, you're the one saying sorry.",
         'You finally say it: "You hurt me."',
         'And suddenly he\'s the one in tears. "After everything I do for you?"',
         "You were never too sensitive. You were right."]
out = Path(sys.argv[1])
for v in sys.argv[2:]:
    lang = 'en-gb' if v.startswith('b') else 'en-us'
    parts = []
    for i, t in enumerate(lines):
        a, sr = k.create(t, voice=v, speed=0.95 if i < 3 else 0.86, lang=lang)
        parts += [a, np.zeros(int(sr * 0.5), dtype=a.dtype)]
    x = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16)
    w = wave.open(str(out / f"{v}.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes()); w.close()
    print('wrote', v)
