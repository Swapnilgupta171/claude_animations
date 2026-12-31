"""v3 extra assets (from approved media only). python -B src/prep3.py"""
import subprocess
from pathlib import Path
P = Path(__file__).resolve().parent.parent; M, A = P/'media', P/'assets'
def ff(*a): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *a], check=True)
# a2: the later part of the same approved Speed section (feet on the glass walkway), muted, for the clip wall + B-roll
ff('-ss', '11', '-t', '11', '-i', str(M/'clipA1_speed_shanghai_raw.mp4'), '-an', '-vf', 'scale=960:-2,fps=30',
   '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-g', '15', '-movflags', '+faststart', str(A/'vid'/'a2.mp4'))
