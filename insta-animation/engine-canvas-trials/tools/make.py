"""One command from two JSON files to a finished short.

  python tools/make.py <project>                 everything: lint → voice → words → lint → check → cues → mix → qa → render → publish
  python tools/make.py <project> --draft         stop after qa + contact sheet (review/all.jpg), no final render
  python tools/make.py <project> --from render   start at a step (voice, words, lint2, check, cues, mix, qa, sheet, render, publish)
  python tools/make.py <project> --revoice       redo the voice even if it exists (after editing script.json text)

Steps never need code edits. When a step fails, read its message, fix script.json or scenes.json, and run again
with --from <that step>. Finished videos are copied to insta-animation/videos/<date>_<project>/.
"""
import sys as _sys
try: _sys.stdout.reconfigure(encoding='utf-8', errors='replace'); _sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception: pass
import json, os, shutil, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENGINE = HERE.parent
STUDIO = ENGINE.parent
runtime = ENGINE / '.runtime'
runtime.mkdir(exist_ok=True)
os.environ.update(TEMP=str(runtime), TMP=str(runtime), TMPDIR=str(runtime),
                  PYTHONDONTWRITEBYTECODE='1', PYTHONUTF8='1',
                  FACELESS_HOME='D:/faceless-shorts-home',
                  HF_HOME=str(ENGINE.parent / 'engine-canvas' / '.runtime' / 'hf'), HF_HUB_OFFLINE='1')
FACELESS = ENGINE.parent / 'faceless-scripts'   # lab copy of studio's voice.py/words.py
VPY = Path(r'D:/faceless-shorts-home/venv/Scripts/python.exe')
COVER_PY = Path(r'C:/Users/Lenovo/AppData/Local/Python/pythoncore-3.14-64/python.exe')
if not COVER_PY.exists(): COVER_PY = Path(sys.executable)
PY = str(VPY) if VPY.exists() else sys.executable
STEPS = ['lint', 'voice', 'words', 'lint2', 'check', 'cues', 'mix', 'qa', 'sheet', 'render', 'publish']


def run(name, cmd, ok_text=None):
    t = time.time()
    print(f'\n▶ {name}: {" ".join(str(c) for c in cmd)}', flush=True)
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding='utf-8', errors='replace')
    out = (r.stdout or '') + (r.stderr or '')
    tail = '\n'.join(out.strip().splitlines()[-25:])
    print(tail)
    if r.returncode != 0 or (ok_text and ok_text not in out):
        print(f'\n✖ {name} FAILED. Fix what the message says, then: python tools/make.py <project> --from {name}')
        sys.exit(1)
    print(f'✔ {name} ({time.time() - t:.0f} s)')
    return out


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    P = Path(sys.argv[1]).resolve()
    args = sys.argv[2:]
    start = args[args.index('--from') + 1] if '--from' in args else 'lint'
    if start not in STEPS: print(f'--from must be one of {STEPS}'); sys.exit(2)
    draft = '--draft' in args
    todo = STEPS[STEPS.index(start):]
    if draft: todo = [s for s in todo if s not in ('render', 'publish')]
    if '--prep' in args: todo = [s for s in todo if s in STEPS[:STEPS.index('qa')]]   # 2026-12-06 batch: everything up to the mix, no qa/sheet/render
    node = ['node', ENGINE / 'tools' / 'capture.mjs', P]
    S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    # Explicit choice wins; ni uses the owner piano by default.
    S.setdefault('end_sound', S.get('series') == 'ni')
    for step in todo:
        if step == 'lint': run('lint', [sys.executable, HERE / 'lint.py', P, '--script'], 'LINT OK')
        elif step == 'voice':
            L = P / 'data' / 'lines.json'
            if (P / 'data' / 'narration.wav').exists() and L.exists() and '--revoice' not in args and L.stat().st_mtime > (P / 'script.json').stat().st_mtime: print('\n▶ voice: data/narration.wav is newer than script.json, kept (use --revoice to redo)')
            else: run('voice', [PY, FACELESS / 'voice.py', P])
        elif step == 'words':
            Wj, Nw = P / 'data' / 'words.json', P / 'data' / 'narration.wav'
            if Wj.exists() and Nw.exists() and Wj.stat().st_mtime > Nw.stat().st_mtime and '--revoice' not in args: print('\n▶ words: data/words.json is up to date, kept')
            else: run('words', [PY, FACELESS / 'words.py', P])
        elif step == 'lint2': run('lint2', [sys.executable, HERE / 'lint.py', P], 'LINT OK')
        elif step == 'check': run('check', node + ['check'], 'CHECK OK')
        elif step == 'cues': run('cues', node + ['cues'])
        elif step == 'mix': run('mix', [PY, HERE / 'mix.py', P])
        elif step == 'qa':
            out = run('qa', node + ['qa'])
            if 'QA OK' not in out: print('\n✖ QA failed; blocking sheet, render, and publish. Fix scenes.json and run --from check.'); sys.exit(1)
        elif step == 'sheet': run('sheet', node + ['sheet', 'review/all.jpg', '1', '10'])
        elif step == 'render': run('render', [sys.executable, Path(__file__).parent / 'render_chunks.py', P])   # chunked: a Chrome crash costs one chunk, not the render
        elif step == 'publish': publish(P, S)
    print('\nDONE' + (' (draft: look at review/all.jpg and review/qa.json, then run --from render)' if draft else ''))


def publish(P, S):
    src = P / 'renders' / f'{P.name}.mp4'
    import datetime, re
    date = S.get('publish_date') or (P.name[:10] if re.match(r'^\d{4}-\d{2}-\d{2}_',P.name) else datetime.date.today().isoformat())
    day = datetime.date.fromisoformat(date).isoformat()
    slug = re.sub(r'^\d{4}-\d{2}-\d{2}_', '', P.name)
    out = STUDIO / 'videos' / f"{day}_{slug}"
    out.mkdir(parents=True, exist_ok=True)
    share = out / f'{P.name}.mp4'
    run('publish', ['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', share])
    run('cover', [COVER_PY, HERE / 'cover.py', src, out / 'cover.jpg', S.get('cover') or S.get('title', ''), '--t', S.get('cover_t', 1.5)]
        + (['--soft'] if S.get('cover_soft') else []) + (['--sub', S['cover_sub']] if S.get('cover_sub') else []))
    # voice-only cut (narration + sound effects, no music) for Instagram, where a trending sound goes under the voice
    vo = P / 'renders' / 'voice-only'
    (vo / 'data').mkdir(parents=True, exist_ok=True)
    for f in ['cues.json', 'narration.wav']: shutil.copy2(P / 'data' / f, vo / 'data' / f)
    (vo / 'script.json').write_text(json.dumps({**S, 'music': 'none'}), encoding='utf-8')
    run('voice-only mix', [PY, HERE / 'mix.py', vo])
    short = P.name.split('_', 1)[-1]
    run('voice-only', ['ffmpeg', '-v', 'error', '-y', '-i', share, '-i', vo / 'data' / 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'apad', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out / f'{short}_voice-only.mp4'])
    wl = P / 'WISHLIST.md'
    if wl.exists(): shutil.copy2(wl, out / 'WISHLIST.md')
    else: print('⚠ no WISHLIST.md: write one (even "none") so the engine team sees what was missing')
    for f in ['script.json', 'scenes.json']: shutil.copy2(P / f, out / f)
    post = S.get('post', {})
    tags = ' '.join('#' + h.lstrip('#') for h in post.get('hashtags', []))
    (out / 'caption.txt').write_text(f"{S.get('title', '')}\n\n{post.get('caption', '')}\n\n{tags}\n\nSources:\n" + '\n'.join('- ' + s for s in S.get('sources', [])) + '\n', encoding='utf-8')
    print(f'published → {out}')


if __name__ == '__main__':
    main()
