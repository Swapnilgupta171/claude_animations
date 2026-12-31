"""Prepare preview-sized assets from media/ (approved downloads) and the approved photos. python -B src/prep.py"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent
M, A = P/'media', P/'assets'; (A/'img').mkdir(parents=True, exist_ok=True); (A/'vid').mkdir(exist_ok=True)
PH = Path(r'D:\cluade-animations\nudge-reports\redesign\shorts\photos')
def ff(*a): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)

# clips (muted video for the player; their audio goes to the master mix)
A1_IN = 3.5   # seconds into the raw section (= stream 0:41.5)
ff('-ss', str(A1_IN), '-t', '14', '-i', str(M/'clipA1_speed_shanghai_raw.mp4'), '-an', '-vf', 'scale=1280:-2,fps=30',
   '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-g', '15', '-movflags', '+faststart', str(A/'vid'/'a1.mp4'))
ff('-i', str(M/'clipB_gta6_dog_sourcevi_1.mp4'), '-an', '-vf', 'scale=600:-2,fps=30',
   '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-g', '15', '-movflags', '+faststart', str(A/'vid'/'b1.mp4'))
ff('-ss', str(A1_IN), '-t', '14', '-i', str(M/'clipA1_speed_shanghai_raw.mp4'), '-vn', '-ac', '2', '-ar', '44100', str(P/'tmp'/'a1_audio.wav'))
ff('-i', str(M/'clipB_gta6_dog_sourcevi_1.mp4'), '-vn', '-ac', '2', '-ar', '44100', str(P/'tmp'/'b1_audio.wav'))
# stills from the clips
for name, src, t in [('a1_f1', 'clipA1_speed_shanghai_raw.mp4', A1_IN+2.0), ('a1_f2', 'clipA1_speed_shanghai_raw.mp4', A1_IN+12.6),
                     ('a1_f3', 'clipA1_speed_shanghai_raw.mp4', A1_IN+16.2), ('b1_f1', 'clipB_gta6_dog_sourcevi_1.mp4', 2.2),
                     ('b1_f2', 'clipB_gta6_dog_sourcevi_1.mp4', 6.0)]:
    ff('-ss', str(t), '-i', str(M/src), '-frames:v', '1', '-q:v', '3', str(A/'img'/f'{name}.jpg'))

def img(src, out, w=None, h=None, q=84, fmt='JPEG'):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    if w and im.width > w: im = im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)
    if h and im.height > h: im = im.resize((round(im.width*h/im.height), h), Image.LANCZOS)
    im.save(A/'img'/out, fmt, quality=q)
    print(out, im.size)
img(M/'jinmao.jpg', 'jinmao.jpg', w=1920, q=80)
img(M/'soda_machines.jpg', 'soda.jpg', w=2200, q=80)
img(PH/'mrbeast-2026.png', 'mrbeast.jpg', h=900, q=84)
img(PH/'speed-2024-chinatown.jpg', 'speed2024.jpg', h=1000, q=84)
for k in ['spokesman', 'contentrewards', 'gameinformer', 'earlygame']:
    img(M/'pages'/f'{k}.png', f'pg_{k}.jpg', w=1600, q=86)
