# How close is a clone? Speaker-embedding cosine similarity against a reference (Chatterbox's voice encoder) + median pitch.
# Usage: chatterbox/.venv/Scripts/python.exe voxcpm/compare.py REF.wav A.wav B.wav ...
import os, sys, glob
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf')
import numpy as np, librosa, torch
from safetensors.torch import load_file
from chatterbox.models.voice_encoder import VoiceEncoder
ve = VoiceEncoder(); ck = glob.glob('D:/cluade-animations/.cache/hf/hub/models--ResembleAI--chatterbox/snapshots/*/ve.safetensors')[0]
ve.load_state_dict(load_file(ck)); ve.eval()
def read(p):
    y, _ = librosa.load(p, sr=16000); y, _ = librosa.effects.trim(y, top_db=40); return y
def emb(y): return ve.embeds_from_wavs([y], sample_rate=16000).mean(0)
def pitch(y):
    f0 = librosa.yin(y, fmin=60, fmax=400, sr=16000, frame_length=1024); r = librosa.feature.rms(y=y, frame_length=1024)[0]
    n = min(len(f0), len(r)); return float(np.median(f0[:n][r[:n] > 0.4 * r.mean()]))
ref = read(sys.argv[1]); e = emb(ref); e /= np.linalg.norm(e)
print(f'reference: pitch {pitch(ref):.0f} Hz')
for p in sys.argv[2:]:
    y = read(p); v = emb(y); v /= np.linalg.norm(v)
    print(f'{os.path.basename(p):32s} similarity {float(e @ v):.3f}  pitch {pitch(y):4.0f} Hz  {len(y) / 16000:5.1f} s')
