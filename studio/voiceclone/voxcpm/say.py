# Speak lines in a cloned voice with OpenBMB VoxCPM2 (Apache-2.0), on the CPU.
# Usage: voxcpm/.venv/Scripts/python.exe voxcpm/say.py REF.wav LINES.json OUT_DIR [--ref-text "..."] [--style "..."] [--only id1,id2]
#   REF.wav    a clean 10-20 s clip of one speaker
#   --ref-text the exact words spoken in REF.wav -> "ultimate cloning" (closest match; --style is ignored there)
#   --style    delivery control without a transcript, e.g. "slow, calm, warm"
#   --cfg      how strongly it follows the reference/style (default 2.0); --steps 10; --seed 7
import os, sys, json, time, argparse
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1'); os.environ.setdefault('HF_HUB_OFFLINE', '1')
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('lines'); ap.add_argument('out')
ap.add_argument('--ref-text', default=''); ap.add_argument('--style', default=''); ap.add_argument('--only', default='')
ap.add_argument('--cfg', type=float, default=2.0); ap.add_argument('--steps', type=int, default=10); ap.add_argument('--seed', type=int, default=7)
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
import torch, soundfile as sf
from voxcpm import VoxCPM
torch.set_num_threads(os.cpu_count() or 8)
t0 = time.time(); m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, device='cpu', optimize=False)
print(f'loaded VoxCPM2 in {time.time() - t0:.0f} s', flush=True)
sr = m.tts_model.sample_rate
log = []
for ln in json.load(open(a.lines, encoding='utf-8'))['lines']:
    if a.only and ln['id'] not in a.only.split(','): continue
    torch.manual_seed(a.seed); t1 = time.time()
    text = f'({a.style}){ln["text"]}' if a.style and not a.ref_text else ln['text']
    kw = dict(text=text, reference_wav_path=a.ref, cfg_value=a.cfg, inference_timesteps=a.steps)
    if a.ref_text: kw.update(prompt_wav_path=a.ref, prompt_text=a.ref_text)
    wav = m.generate(**kw)
    sf.write(os.path.join(a.out, ln['id'] + '.wav'), wav, sr); d = len(wav) / sr; el = time.time() - t1
    msg = f"{ln['id']}: {d:.1f} s audio in {el:.0f} s ({el / max(d, .1):.0f}x real time)"; print(msg, flush=True); log.append(msg)
open(os.path.join(a.out, 'timing.txt'), 'a', encoding='utf-8').write('\n'.join(log) + '\n')
