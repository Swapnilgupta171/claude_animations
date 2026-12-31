# Render every line in a manifest with the cloned voice (Chatterbox, CPU). Resumable: lines already on disk are skipped.
# Usage: chatterbox/.venv/Scripts/python.exe chatterbox/render_all.py REF.wav MANIFEST.json OUT_DIR [--take 1] [--only id1,id2] [--seed-offset 0]
#   Writes OUT_DIR/<id>.t<take>.wav and appends one JSON line per render to OUT_DIR/render_log.jsonl.
import os, sys, json, time, argparse
os.environ.setdefault('HF_HOME', 'D:/cluade-animations/.cache/hf'); os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS', '1'); os.environ.setdefault('PYTHONUTF8', '1')
import torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('manifest'); ap.add_argument('out')
ap.add_argument('--take', type=int, default=1); ap.add_argument('--only', default=''); ap.add_argument('--seed-offset', type=int, default=0)
ap.add_argument('--styles', default='', help='only these styles, comma separated')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); torch.set_num_threads(os.cpu_count() or 8)
rows = json.load(open(a.manifest, encoding='utf-8'))['lines']
only = set(a.only.split(',')) if a.only else None; styles = set(a.styles.split(',')) if a.styles else None
todo = [r for r in rows if (not only or r['id'] in only) and (not styles or r['style'] in styles)
        and not os.path.exists(os.path.join(a.out, f"{r['id']}.t{a.take}.wav"))]
print(f'{len(todo)} lines to render (take {a.take})', flush=True)
if not todo: sys.exit(0)
t0 = time.time(); m = ChatterboxTTS.from_pretrained(device='cpu'); print(f'loaded chatterbox in {time.time() - t0:.0f} s', flush=True)
m.prepare_conditionals(a.ref, exaggeration=.5)
done_audio = done_time = 0
for k, r in enumerate(todo):
    torch.manual_seed(r['seed'] + a.seed_offset + 1000 * (a.take - 1)); t1 = time.time()
    try:
        wav = m.generate(r['text'], exaggeration=r['exag'], cfg_weight=r['cfg'])
    except Exception as e:
        print(f"FAILED {r['id']}: {e}", flush=True); continue
    dst = os.path.join(a.out, f"{r['id']}.t{a.take}.wav"); tmp = dst + '.part.wav'
    ta.save(tmp, wav, m.sr); os.replace(tmp, dst)
    d = wav.shape[-1] / m.sr; el = time.time() - t1; done_audio += d; done_time += el
    left = sum(len(x['text']) for x in todo[k + 1:]) / max(1, sum(len(x['text']) for x in todo[:k + 1])) * (time.time() - t0)
    print(f"[{k + 1}/{len(todo)}] {r['id']} {r['style']}: {d:.1f} s in {el:.0f} s ({el / max(d, .1):.1f}x) · ~{left / 60:.0f} min left", flush=True)
    with open(os.path.join(a.out, 'render_log.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps({'id': r['id'], 'take': a.take, 'dur': round(d, 3), 'secs': round(el, 1), 'exag': r['exag'], 'cfg': r['cfg'],
                            'seed': r['seed'] + a.seed_offset + 1000 * (a.take - 1), 'at': time.strftime('%H:%M:%S')}) + '\n')
print(f'done: {done_audio / 60:.1f} min of audio in {done_time / 60:.0f} min', flush=True)
