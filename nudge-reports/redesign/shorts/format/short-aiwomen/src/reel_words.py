"""Word times of the reel's own audio (local faster-whisper, no download). -> tmp/reel_words.json
D:/faceless-shorts-home/venv/Scripts/python.exe -B src/reel_words.py"""
import os, sys, json
from pathlib import Path
F = Path(__file__).resolve().parent.parent
os.environ.update(TMP=str(F/'tmp'), TEMP=str(F/'tmp'))
from faster_whisper import WhisperModel
REEL = F.parents[2] / 'research' / 'ai-humans' / 'reel' / 'reel.mp4'
wm = WhisperModel('medium.en', device='cpu', compute_type='int8', download_root=r'D:\cluade-animations\.cache\hf\hub', local_files_only=True)
segs, _ = wm.transcribe(str(REEL), word_timestamps=True, language='en', vad_filter=False)
out = []
for s in segs:
    print(f'{s.start:6.2f}-{s.end:6.2f} {s.text}')
    out += [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in s.words]
(F/'tmp'/'reel_words.json').write_text(json.dumps(out))
