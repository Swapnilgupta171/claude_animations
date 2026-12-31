"""Render the final video in short chunks, each with a fresh headless Chrome, then join them.

  python tools/render_chunks.py <project> [--chunk 6] [--tries 4]

Why (2026-11-20): on this machine Chrome often drops the connection or stops answering part-way through a
1000-frame render, so a single-pass render fails at a random frame and starts over from zero. Here a crash
only costs one chunk, which is retried; finished chunks are kept. Output: renders/<project name>.mp4 (the
same file the publish step reads), with the full data/mix.wav laid over the joined picture.
"""
import hashlib, json, os, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
args = sys.argv[1:]
P = Path(args[0]).resolve()
CH = float(args[args.index('--chunk') + 1]) if '--chunk' in args else 6.0
TRIES = int(args[args.index('--tries') + 1]) if '--tries' in args else 4
FPS = int(os.environ.get('FPS', '30'))
dur = json.loads((P / 'data' / 'lines.json').read_text(encoding='utf-8'))['duration']
parts_dir = P / 'renders' / 'parts'; parts_dir.mkdir(parents=True, exist_ok=True)

# chunk edges on whole frames so the joined video has exactly round(dur * FPS) frames
n_total = round(dur * FPS); step = round(CH * FPS)
edges = list(range(0, n_total, step)) + [n_total]
# A reusable chunk belongs to both a time interval and an exact revision of the drawings.
def visual_revision():
    digest = hashlib.sha256()
    inputs = [P / 'script.json', P / 'scenes.json', P / 'data/lines.json', P / 'data/words.json', HERE / 'capture.mjs']
    for folder in [HERE.parent / 'engine', HERE.parent / 'canvas']:
        inputs.extend(p for p in folder.rglob('*') if p.is_file() and '.backup-' not in p.name)
    for item in sorted(set(inputs)):
        if item.is_file():
            digest.update(str(item).encode())
            digest.update(item.read_bytes())
    digest.update(str(FPS).encode())
    return digest.hexdigest()

revision = visual_revision()
parts = []
for k in range(len(edges) - 1):
    a0, a1 = edges[k] / FPS, edges[k + 1] / FPS
    out = parts_dir / f'part{k:02d}.mp4'
    parts.append(out)
    stamp = parts_dir / f'part{k:02d}.ok'
    if out.exists() and stamp.exists() and stamp.read_text() == f'{revision} {a0:.4f}-{a1:.4f}':
        print(f'part {k}: kept ({a0:.2f}-{a1:.2f} s)'); continue
    for attempt in range(1, TRIES + 1):
        t0 = time.time()
        r = subprocess.run(['node', str(HERE / 'capture.mjs'), str(P), 'video', str(out), f'{a0:.4f}', f'{a1:.4f}'], capture_output=True, text=True)
        if r.returncode == 0 and out.exists():
            stamp.write_text(f'{revision} {a0:.4f}-{a1:.4f}')
            print(f'part {k}: {a0:.2f}-{a1:.2f} s rendered in {time.time() - t0:.0f} s' + (f' (try {attempt})' if attempt > 1 else ''), flush=True)
            break
        err = (r.stderr or r.stdout).strip().splitlines()
        print(f'part {k}: try {attempt} failed: {next((l for l in err if "Error" in l), err[-1] if err else "?")}', flush=True)
    else:
        sys.exit(f'part {k} failed {TRIES} times; run this again to resume from the finished parts')

# join the picture, then lay the full mix over it (one continuous audio track, no clicks at the joins)
lst = parts_dir / 'list.txt'
lst.write_text(''.join(f"file '{p.as_posix()}'\n" for p in parts), encoding='utf-8')
final = P / 'renders' / f'{P.name}.mp4'
mix = P / 'data' / 'mix.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(mix),
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-t', f'{n_total / FPS:.6f}', '-movflags', '+faststart', str(final)], check=True)
probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)], capture_output=True, text=True).stdout.strip()
print(f'{final} ({len(parts)} parts, {probe} s)')
