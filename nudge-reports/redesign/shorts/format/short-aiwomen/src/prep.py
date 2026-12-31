"""Media for the preview, all from the owner's copy of the reel (no downloads).
python -B src/prep.py -> ../assets/vid/reel.mp4 (720x1280, muted, a keyframe every 6 frames so the tiles seek fast),
../tmp/reel_audio.wav (for mix.py), ../assets/img/w1..w4.jpg (the freeze frames), ../assets/fonts/."""
import shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent
REEL = F.parents[2] / 'research' / 'ai-humans' / 'reel' / 'reel.mp4'
for d in ('vid', 'img', 'fonts'): (F / 'assets' / d).mkdir(parents=True, exist_ok=True)
for f in ('Archivo.ttf', 'Inter-ExtraBold.otf'):
    shutil.copy2(F.parent / 'assets' / 'fonts' / f, F / 'assets' / 'fonts' / f)
run = lambda *a: subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)
run('-i', str(REEL), '-an', '-vf', 'scale=720:1280', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-g', '6', '-keyint_min', '6',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(F / 'assets' / 'vid' / 'reel.mp4'))
run('-i', str(REEL), '-vn', '-ac', '2', '-ar', '44100', str(F / 'tmp' / 'reel_audio.wav'))
# freeze frames for "same hands, same bottle": both hands on the head, bottle in shot where there is one
for k, t in {'w1': 1.0, 'w2': 13.5, 'w3': 21.0, 'w4': 39.0}.items():
    run('-ss', str(t), '-i', str(REEL), '-frames:v', '1', '-vf', 'scale=720:1280', '-q:v', '3', str(F / 'assets' / 'img' / f'{k}.jpg'))
print('ok')
