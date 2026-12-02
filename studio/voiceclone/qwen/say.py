# Speak lines in a cloned voice with Qwen3-TTS Base (Apache 2.0), on the CPU.
# Usage: qwen/.venv/Scripts/python.exe qwen/say.py REF.wav REF.txt LINES.json OUT_DIR [--model Qwen/Qwen3-TTS-12Hz-0.6B-Base] [--seed 7]
#   REF.wav + REF.txt: a clean 5-20 s clip of the speaker and its exact transcript (ICL mode copies voice and delivery)
#   LINES.json: {"lines": [{"id": "...", "text": "..."}]}  ->  OUT_DIR/<id>.wav (24 kHz) + OUT_DIR/timing.txt
import os, sys, json, time, argparse
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1'); os.environ.setdefault('PYTHONUTF8', '1')
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('ref_txt'); ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--model', default='Qwen/Qwen3-TTS-12Hz-0.6B-Base'); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--only', default='')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); torch.set_num_threads(os.cpu_count() or 8)
t0 = time.time(); m = Qwen3TTSModel.from_pretrained(a.model, device_map='cpu', dtype=torch.float32); print(f'loaded {a.model} in {time.time() - t0:.0f} s', flush=True)
prompt = m.create_voice_clone_prompt(ref_audio=a.ref, ref_text=open(a.ref_txt, encoding='utf-8').read().strip())
log = []
for ln in json.load(open(a.lines, encoding='utf-8'))['lines']:
    if a.only and ln['id'] not in a.only.split(','): continue
    torch.manual_seed(a.seed); t1 = time.time()
    wavs, sr = m.generate_voice_clone(text=ln['text'], language='English', voice_clone_prompt=prompt)
    sf.write(os.path.join(a.out, ln['id'] + '.wav'), wavs[0], sr); d = len(wavs[0]) / sr; el = time.time() - t1
    msg = f"{ln['id']}: {d:.1f} s audio in {el:.0f} s ({el / max(d, .1):.1f}x real time)"; print(msg, flush=True); log.append(msg)
open(os.path.join(a.out, 'timing.txt'), 'w').write('\n'.join(log) + '\n')
