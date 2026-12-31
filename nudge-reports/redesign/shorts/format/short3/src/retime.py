"""Retime the whole Short to a new voice take (ElevenLabs or anything else). ONE STEP:
    D:/faceless-shorts-home/venv/Scripts/python.exe src/retime.py [voice file]
Default voice file: shorts/voice/01-speed.mp3 (VOICE = below). It writes assets/voice.wav and timeline.json
(word times, mouth shapes, shot starts, emotion tags), then src/shots_json.py turns that into shot cues.
After it: python src/shots_json.py ; python src/ghosts.py ; render ; mix  (see README.md).

How word times are found: faster-whisper (local small.en, no download) hears the take with word timestamps; the heard
letters are matched to the script's letters (so "I Show Speed" still matches "IShowSpeed"); each script word gets the
time of the heard letters it matched, words it missed are spread between their neighbours; then every word start is
nudged onto the loudness rise next to it, because whisper tends to start words 0.1-0.2 s early.
The script words and line ids come from src/voice.py (L). Emotion tags like [whispers] are read from
shorts/VOICE-SCRIPTS.md and stored per line for acting; they never reach the captions."""
import sys, json, re, difflib, subprocess, shutil, os
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent; SHORTS = P.parent.parent
os.environ['TMP'] = os.environ['TEMP'] = str(P/'tmp')
sys.path.insert(0, r'D:\cluade-animations\nudge-reports\redesign\mascot\rig'); sys.path.insert(0, str(Path(__file__).parent))
from scipy.io import wavfile
import lipsync as LS
from kokoro_onnx.tokenizer import Tokenizer
from voice import L
VOICE = SHORTS/'voice'/'03-expedia.mp3'; SECTION = '## 03-expedia.mp3'
# shot -> the script lines it carries (the storyboard's split; edit for another Short)
SHOTS = [('s01','a1'),('s02','a2'),('s03','b1'),('s04','b2'),('s05','b3'),('s06','b4 b5'),('s07','b6'),('s08','c1'),('s09','c2'),('s10','c3'),
         ('s11','d1 d2 d3'),('s12','d4'),('s13','e1'),('s14','e2'),('s15','e3'),('s16','e4'),('s17','f1'),('s18','f2'),('s19','g1'),('s20','g2')]
SPOKEN = {'2026.': 'twenty twenty six', 'IShowSpeed': 'I show speed', 'twelve-hour': 'twelve hour'}      # for mouth shapes only
LEAD, TAIL = .12, 1.5
FIX = {}
# hand-read from the loudness curve of 03-expedia, in seconds of the TRIMMED voice (applied after the trim): (word, line) -> (t0, t1)
TFIX = {('And', 'a2'): (3.15, 3.33), ('gave', 'a2'): (3.34, 3.6), ('2026.', 'b1'): (5.48, 6.45), ('They', 'b2'): (6.88, 6.98), ('make', 'b2'): (6.99, 7.26),
        ('They', 'd2'): (23.82, 24.0), ('also', 'd2'): (24.0, 24.36), ('The', 'e4'): (36.9, 37.02), ('clips', 'e4'): (37.04, 37.37)}   # seconds in the source file: "Twice" starts after a 0.6 s pause that whisper skipped
SHIFT = .15                    # whisper word times run early by about this much (measured on the Kokoro take against loudness-read times)          # silence kept before the first word; hold after the last word (the ending lands)
NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '12': 'twelve', '1000': 'one thousand', '100': 'one hundred'}

def letters(s): return re.sub(r'[^a-z]', '', s.lower())
def heard_norm(w):
    w = w.lower().replace(',', '').replace('$', '').replace('%', ' percent')
    return letters(re.sub(r'\d+', lambda m: ' ' + NUM.get(m.group(), m.group()) + ' ', w))

def decode(src):
    out = P/'tmp'/'voice_in.wav'
    subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(src), '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', str(out)])
    sr, x = wavfile.read(out); return sr, x.astype(float)/32768, out

def hear(path, prompt):
    from faster_whisper import WhisperModel
    big = 'small.en' if (Path(LS.WHISPER_ROOT)/'models--Systran--faster-whisper-small.en').exists() else 'base.en'
    wm = WhisperModel(big, device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True, cpu_threads=4)
    segs, _ = wm.transcribe(str(path), word_timestamps=True, language='en', initial_prompt=prompt, condition_on_previous_text=False, vad_filter=False)
    return [(a.word.strip(), float(a.start) + SHIFT, float(a.end) + SHIFT) for s in segs for a in s.words], big

def align(script, heard):
    """script: [(word, line)], heard: [(word, t0, t1)] -> [[word, t0, t1, line]] by letter matching."""
    A, ai = '', []; B, bt = '', []
    for i, (w, _) in enumerate(script): s = letters(w); A += s; ai += [i] * len(s)
    for w, t0, t1 in heard:
        s = heard_norm(w); n = len(s)
        for k in range(n): B += s[k]; bt.append(t0 + (t1 - t0) * (k + .5) / n)
    m = difflib.SequenceMatcher(None, A, B, autojunk=False)
    got = {}
    for a, b, n in m.get_matching_blocks():
        for k in range(n): got.setdefault(ai[a + k], []).append(bt[b + k])
    out = []
    for i, (w, line) in enumerate(script):
        ts = got.get(i); ok = ts and len(ts) >= max(1, len(letters(w)) * .4)
        out.append([w, min(ts) - .03 if ok else None, max(ts) + .05 if ok else None, line])
    for i, o in enumerate(out):                            # spread missed words between their neighbours
        if o[1] is not None: continue
        j = i
        while j < len(out) and out[j][1] is None: j += 1
        a = out[i - 1][2] if i else 0; b = out[j][1] if j < len(out) else a + .4 * (j - i)
        for k in range(i, j): out[k][1] = a + (b - a) * (k - i) / (j - i); out[k][2] = a + (b - a) * (k - i + 1) / (j - i)
    for a, b in zip(out, out[1:]): a[2] = min(a[2], b[1]) if b[1] > a[1] else a[2]
    return out, sum(1 for i in range(len(script)) if i in got) / len(script)

def snap(words, x, sr):
    """move each word start to the loudness rise within -0.06..+0.22 s of it (only where the rise is clear)"""
    hop = sr // 100; e = np.sqrt(np.convolve(x**2, np.ones(hop * 2)/(hop * 2), 'same'))[::hop]; thr = max(.008, np.percentile(e, 60) * .25)
    for w in words:
        i0 = int(w[1] * 100); lo, hi = max(1, i0 - 6), min(len(e) - 1, i0 + 22)
        for i in range(lo, hi):
            if e[i - 1] < thr <= e[i]: w[1] = min(i / 100, w[2] - .05); break

def tags():
    t = (SHORTS/'VOICE-SCRIPTS.md').read_text(encoding='utf8') if (SHORTS/'VOICE-SCRIPTS.md').exists() else ''
    if SECTION not in t: return [], ''
    body = t.split(SECTION, 1)[1].split('\n## ', 1)[0]; out = []; plain = re.sub(r'\[[^\]]*\]', '', body)
    for m in re.finditer(r'\[([^\]]+)\]\s*([A-Za-z\']+)', body): out.append((m.group(1), m.group(2), len(letters(re.sub(r'\[[^\]]*\]', '', body[:m.start()])))))
    return out, plain

def main():
    test = '--test' in sys.argv; args = [a for a in sys.argv[1:] if not a.startswith('--')]   # --test: write tmp/timeline.test.json only
    src = Path(args[0]) if args else VOICE
    if not src.exists(): raise SystemExit(f'no voice file at {src}')
    sr, x, wav = decode(src)
    script = [(w, id) for id, txt, say, sp in L for w in txt.split()]
    tg, plain = tags()
    if plain and letters(plain) != letters(' '.join(w for w, _ in script)):
        print('NOTE: VOICE-SCRIPTS.md words differ from src/voice.py L (captions follow voice.py):')
        for op in difflib.ndiff(re.sub(r'\.\.\.', ' ', plain).split(), [w for w, _ in script]):
            if op[0] in '+-': print('  ', op)
    heard, model = hear(wav, ' '.join(w for w, _ in script))
    words, cover = align(script, heard); snap(words, x, sr)
    for w in words:                                        # hand-read from the loudness curve (whisper put these in the silence)
        if w[0] in FIX: w[1], w[2] = FIX[w[0]]
    print(f'whisper {model}: heard {len(heard)} words; {cover:.0%} of script words matched by letters')
    # trim: keep LEAD before the first word, TAIL after the last
    a = max(0, words[0][1] - LEAD); end = words[-1][2] - a + TAIL          # silence is padded on if the file ends sooner
    for w in words: w[1] = round(w[1] - a, 3); w[2] = round(w[2] - a, 3)
    for w in words:
        if (w[0], w[3]) in TFIX: w[1], w[2] = TFIX[(w[0], w[3])]
    v = x[int(a * sr): int((a + end) * sr)]; v = np.concatenate([v, np.zeros(max(0, int(end * sr) - len(v)))])
    fade = int(.3 * sr); v[-fade:] *= np.linspace(1, 0, fade)
    if test: TL = P/'tmp'/'timeline.test.json'
    else:
        TL = P/'timeline.json'
        if TL.exists(): shutil.copy(P/'timeline.json', P/'tmp'/'timeline.before-retime.json')
        if (P/'assets'/'voice.wav').exists(): shutil.copy(P/'assets'/'voice.wav', P/'tmp'/'voice.before-retime.wav')
    wavfile.write(P/'tmp'/'voice.test.wav' if test else P/'assets'/'voice.wav', 48000, (np.clip(v / max(1e-6, abs(v).max()) * .9, -1, 1) * 32000).astype('int16'))
    tok = Tokenizer(); ph = lambda w: tok.phonemize(re.sub(r"[^A-Za-z' ]", '', SPOKEN.get(w, w)), 'en-us')
    W = [dict(w=w, t0=t0, t1=t1, line=l) for w, t0, t1, l in words]
    vis = [[round(p, 3), round(q, 3), m] for p, q, m in LS.visemes_for([(w, t0, t1) for w, t0, t1, l in words], ph, end) if m != 'closed']
    first = {}
    for w in W: first.setdefault(w['line'], w['t0'])
    shots = []
    for i, (s, ls) in enumerate(SHOTS): shots.append(dict(id=s, lines=ls.split(), t0=0 if i == 0 else round(round((first[ls.split()[0]] - .07) * 30) / 30, 4)))
    for p, q in zip(shots, shots[1:] + [dict(t0=round(end, 2))]): p['d'] = round(q['t0'] - p['t0'], 4)
    for s in shots: s['words'] = [[w['w'], round(w['t0'] - s['t0'], 2), round(w['t1'] - s['t0'], 2)] for w in W if w['line'] in s['lines']]
    # emotion tags -> the line of the word they precede (for acting only)
    starts = []; n = 0
    for w, l in script: starts.append((n, l)); n += len(letters(w))
    T = [dict(tag=t, word=wd, line=max([s for s in starts if s[0] <= pos], default=(0, script[0][1]))[1]) for t, wd, pos in tg]
    json.dump(dict(fps=30, end=round(end, 2), source=str(src), note='shots[].words are seconds from the start of that shot', shots=shots, words=W, visemes=vis, tags=T), open(TL, 'w'), indent=0)
    print('END', round(end, 2), 's'); [print(f"{s['id']} {s['t0']:6.2f} {s['d']:5.2f}" + ('  <-- over 5 s' if s['d'] > 5 else '')) for s in shots]
    print('tags:', ', '.join(f"{t['tag']}@{t['line']}" for t in T) or 'none')
if __name__ == '__main__': main()
