"""Transcribe every reel in reels/<h>/grid.json -> reels/<h>/tx/<sc>.txt (reels already done in top/ are copied).
Downloads one reel at a time (polite pacing), transcribes, then deletes the video to save disk.
Resumable. If Instagram starts refusing, waits 10 min and retries (up to 3 times per creator).
Usage: python transcribe_all.py h1 h2 ..."""
import sys, os, json, time, random, shutil, subprocess, wave
import numpy as np, yt_dlp
from faster_whisper import WhisperModel
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reels')
m = WhisperModel("small", device="cpu", compute_type="int8")

def tx(video, out):
    w = out[:-4] + '.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video, '-ac', '1', '-ar', '16000', w], check=True)
    with wave.open(w) as wf: a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    os.remove(w)
    segs, info = m.transcribe(a, vad_filter=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(f"lang={info.language} dur={info.duration:.0f}s\n")
        for s in segs: f.write(f"[{s.start:5.1f}] {s.text.strip()}\n")

for h in sys.argv[1:]:
    grid = json.load(open(os.path.join(R, h, 'grid.json')))
    rev = bool(os.environ.get('REV'))  # REV=1: second worker, walks the grid from the end so it never races the first
    if rev: grid = grid[::-1]
    td, top = os.path.join(R, h, 'tx'), os.path.join(R, h, 'top')
    os.makedirs(td, exist_ok=True)
    tmp = os.path.join(R, h, '_tmp_rev' if rev else '_tmp'); os.makedirs(tmp, exist_ok=True)
    retries, fails, done = 0, 0, 0
    ydl = yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'outtmpl': os.path.join(tmp, '%(id)s.%(ext)s'), 'format': 'mp4/best'})
    i = 0
    while i < len(grid):
        sc = grid[i]['shortcode']; out = os.path.join(td, sc + '.txt')
        if os.path.exists(out): i += 1; continue
        if os.path.exists(os.path.join(top, sc + '.txt')):
            shutil.copy(os.path.join(top, sc + '.txt'), out); i += 1; continue
        try:
            ydl.download([grid[i]['url']])
            v = os.path.join(tmp, sc + '.mp4')
            tx(v, out); os.remove(v); fails = 0; done += 1
            print(h, sc, 'ok', flush=True)
        except Exception as e:
            fails += 1; print(h, sc, 'FAIL', str(e)[:150], flush=True)
            if fails >= 5:
                retries += 1
                if retries > 3: print(h, 'giving up for now', flush=True); break
                print(h, 'pausing 10 min', flush=True); time.sleep(600); fails = 0; continue
        i += 1
        time.sleep(random.uniform(4, 9))
    shutil.rmtree(tmp, ignore_errors=True)
    n = len([f for f in os.listdir(td) if f.endswith('.txt')])
    print(h, 'TRANSCRIBED', n, '/', len(grid), flush=True)
