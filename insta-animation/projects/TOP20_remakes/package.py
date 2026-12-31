"""Package one finished TP project into insta-animation/videos/<date>_<project>/ (like make.py publish, but into the lab's
videos folder and from the finished renders/<project>_final.mp4):
  <project>.mp4  (vignette + grade + music)   <short>_voice-only.mp4 (no music: the file Content OS auto-posts)
  cover.jpg, caption.txt, script.json, scenes.json, WISHLIST.md
  python package.py <project-folder> [--date 2026-12-20]
"""
import json, os, shutil, subprocess, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
P = Path(sys.argv[1]).resolve()
DATE = sys.argv[sys.argv.index('--date') + 1] if '--date' in sys.argv else '2026-12-20'
TOOLS = P.parent.parent / 'engine-lab' / 'tools'
VPY = Path.home() / '.faceless-shorts' / 'venv' / 'Scripts' / 'python.exe'
PY = str(VPY) if VPY.exists() else sys.executable
S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
src = P / 'renders' / f'{P.name}_final.mp4'
assert src.exists(), f'no {src}'
out = P.parent.parent / 'videos' / f'{DATE}_{P.name}'
out.mkdir(parents=True, exist_ok=True)


def run(cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode: print((r.stdout or '')[-1500:], (r.stderr or '')[-1500:]); sys.exit(f'FAILED: {cmd[:3]}')


share = out / f'{P.name}.mp4'
run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', share])
run([sys.executable, TOOLS / 'cover.py', src, out / 'cover.jpg', S.get('cover') or S['title'], '--t', S.get('cover_t', 1.5)])
vo = P / 'renders' / 'voice-only'
(vo / 'data').mkdir(parents=True, exist_ok=True)
for f in ['cues.json', 'narration.wav']: shutil.copy2(P / 'data' / f, vo / 'data' / f)
(vo / 'script.json').write_text(json.dumps({**S, 'music': 'none'}), encoding='utf-8')
run([PY, TOOLS / 'mix.py', vo])
short = P.name.split('_', 1)[-1]
for old in out.glob('*_voice-only.mp4'): old.unlink()
run(['ffmpeg', '-v', 'error', '-y', '-i', share, '-i', vo / 'data' / 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac',
     '-b:a', '160k', '-shortest', '-movflags', '+faststart', out / f'{P.name.split("_")[0]}_{short}_voice-only.mp4'])
for f in ['script.json', 'scenes.json', 'WISHLIST.md']:
    if (P / f).exists(): shutil.copy2(P / f, out / f)
post = S.get('post', {})
tags = ' '.join('#' + h.lstrip('#') for h in post.get('hashtags', []))
(out / 'caption.txt').write_text(f"{S['title']}\n\n{post.get('caption', '')}\n\n{tags}\n\nSources:\n" + '\n'.join('- ' + s for s in S.get('sources', [])) + '\n', encoding='utf-8')
print(f'packaged → {out}')
