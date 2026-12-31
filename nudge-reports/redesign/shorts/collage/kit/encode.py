"""python kit/encode.py <reel> : joins frames already in _frames/<reel> with the reel's sound (after a render that stopped at the last step)"""
import sys,re;from pathlib import Path
s=(Path(__file__).parent/'render.py').read_text(encoding='utf8');n=sys.argv[1]
import subprocess,shutil,time;t=time.time();ROOT=Path(__file__).resolve().parents[1];BUSY='';F=ROOT/'_frames'/n;c=len(list(F.glob('*.jpg')))
exec(re.sub(r'^    ','',s[s.index("    wav=ROOT/'reels'"):],flags=re.M))
