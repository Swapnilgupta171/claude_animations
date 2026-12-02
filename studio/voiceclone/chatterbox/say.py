# Speak lines in a cloned voice with Resemble AI Chatterbox (MIT), on the CPU.
# Usage: chatterbox/.venv/Scripts/python.exe chatterbox/say.py REF.wav LINES.json OUT_DIR [--exag .5] [--cfg .5] [--seed 7]
#   REF.wav: a clean ~10 s clip of the speaker (no transcript needed)
#   --exag: expressiveness (0.25 calm ... 0.7+ dramatic); --cfg: lower = slower, more deliberate pacing
import os, sys, json, time, argparse
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1'); os.environ.setdefault('PYTHONUTF8', '1')
import torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--exag', type=float, default=.5); ap.add_argument('--cfg', type=float, default=.5); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--only', default='')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); torch.set_num_threads(os.cpu_count() or 8)
t0 = time.time(); m = ChatterboxTTS.from_pretrained(device='cpu'); print(f'loaded chatterbox in {time.time() - t0:.0f} s', flush=True)
m.prepare_conditionals(a.ref, exaggeration=a.exag)
log = []
for ln in json.load(open(a.lines, encoding='utf-8'))['lines']:
    if a.only and ln['id'] not in a.only.split(','): continue
    torch.manual_seed(a.seed); t1 = time.time()
    wav = m.generate(ln['text'], exaggeration=a.exag, cfg_weight=a.cfg)
    ta.save(os.path.join(a.out, ln['id'] + '.wav'), wav, m.sr); d = wav.shape[-1] / m.sr; el = time.time() - t1
    msg = f"{ln['id']}: {d:.1f} s audio in {el:.0f} s ({el / max(d, .1):.1f}x real time)"; print(msg, flush=True); log.append(msg)
open(os.path.join(a.out, 'timing.txt'), 'w').write('\n'.join(log) + '\n')
