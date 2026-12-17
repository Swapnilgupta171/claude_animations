"""Download the top reels per creator (by views, plus extra shortcodes), transcribe, and grab frames.
Usage: python watch_top.py <handle> <topN> [extra_sc ...]
Out: reels/<h>/top/<sc>.mp4, .txt (transcript), <sc>_sheet.jpg (4 frames)."""
import sys, json, os, subprocess
import yt_dlp
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reels')
h, n = sys.argv[1], int(sys.argv[2]); extra = sys.argv[3:]
grid = json.load(open(os.path.join(R, h, 'grid.json')))
picks = [g['shortcode'] for g in sorted([g for g in grid if g['views']], key=lambda g: -g['views'])[:n]]
picks += [e for e in extra if e not in picks]
d = os.path.join(R, h, 'top'); os.makedirs(d, exist_ok=True)
with yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'outtmpl': os.path.join(d, '%(id)s.%(ext)s'), 'format': 'mp4/best'}) as y:
    for sc in picks:
        if not os.path.exists(os.path.join(d, sc + '.mp4')):
            try: y.download([f'https://www.instagram.com/reel/{sc}/'])
            except Exception as e: print('dl fail', sc, str(e)[:120], flush=True)
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for sc in picks:
    v = os.path.join(d, sc + '.mp4'); t = os.path.join(d, sc + '.txt')
    if not os.path.exists(v) or os.path.exists(t): continue
    w = os.path.join(d, sc + '.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', v, '-ac', '1', '-ar', '16000', w])
    import wave, numpy as np
    with wave.open(w) as wf: a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(w)
    segs, info = m.transcribe(a, vad_filter=True)
    with open(t, 'w', encoding='utf-8') as f:
        f.write(f"lang={info.language} dur={info.duration:.0f}s\n")
        for s in segs: f.write(f"[{s.start:5.1f}] {s.text.strip()}\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', v, '-vf', 'fps=4/{0},scale=270:-1,tile=4x1'.format(max(int(info.duration), 4)), '-frames:v', '1', os.path.join(d, sc + '_sheet.jpg')])
    print('done', sc, flush=True)
print(h, 'watch_top finished', flush=True)
