"""Stand-in voice + visemes. Run with D:/faceless-shorts-home/venv/Scripts/python.exe -B src/voice.py
Writes ../voice/<id>.wav and ../voice/visemes.json via the rig's lipsync.py (read-only use)."""
import json, os, sys, subprocess
from pathlib import Path
P = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from lines import L
VOICE = os.environ.get('VOICE', 'am_fenrir')
js = [dict(id=i, text=t, speed=s, voice=VOICE) for i, t, s, g, sec in L]
json.dump(js, open(P/'tmp'/'lines.json', 'w'), indent=1)
env = dict(os.environ, TMP=str(P/'tmp'), TEMP=str(P/'tmp'), PYTHONDONTWRITEBYTECODE='1', HF_HOME=str(P/'tmp'/'hf'))
subprocess.run([sys.executable, '-B', r'D:\cluade-animations\nudge-reports\redesign\mascot\rig\lipsync.py',
                str(P/'tmp'/'lines.json'), str(P/'voice3')], env=env, check=True)
