# Voice a whole narration script, line by line, in a cloned voice (Chatterbox, CPU). Resumable: lines already made are skipped.
# Usage: chatterbox/.venv/Scripts/python.exe chatterbox/voice_script.py REF.wav SRC_VO_DIR OUT_VO_DIR [--exag .5] [--cfg .5] [--seed 7] [--redo v5:3,v1:0]
#   SRC_VO_DIR/<block>/data/lines.json gives the text of each line (the placeholder voice's folder)
#   OUT_VO_DIR/<block>/lines/<i>.wav   one file per line (assemble.py joins them into narration.wav + lines.json)
import os, sys, json, time, argparse, glob
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1'); os.environ.setdefault('PYTHONUTF8', '1')
import torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--exag', type=float, default=.5); ap.add_argument('--cfg', type=float, default=.5); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--redo', default='')
a = ap.parse_args(); torch.set_num_threads(os.cpu_count() or 8)
redo = {tuple(x.split(':')) for x in a.redo.split(',') if x}
m = ChatterboxTTS.from_pretrained(device='cpu'); m.prepare_conditionals(a.ref, exaggeration=a.exag)
for bdir in sorted(glob.glob(os.path.join(a.src, '*', 'data', 'lines.json'))):
    blk = bdir.split(os.sep)[-3] if os.sep in bdir else bdir.replace('\\', '/').split('/')[-3]
    od = os.path.join(a.out, blk, 'lines'); os.makedirs(od, exist_ok=True)
    for ln in json.load(open(bdir, encoding='utf-8'))['lines']:
        p = os.path.join(od, f"{ln['i']:02d}.wav")
        if os.path.exists(p) and (blk, str(ln['i'])) not in redo: continue
        torch.manual_seed(a.seed); t1 = time.time(); wav = m.generate(ln['text'], exaggeration=a.exag, cfg_weight=a.cfg)
        ta.save(p, wav, m.sr); print(f"{blk}:{ln['i']:02d} {wav.shape[-1] / m.sr:4.1f} s in {time.time() - t1:3.0f} s  {ln['text']}", flush=True)
print('ALL DONE', flush=True)
