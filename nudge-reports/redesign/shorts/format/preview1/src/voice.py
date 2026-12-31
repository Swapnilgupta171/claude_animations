"""Full voice for Short 1: Kokoro am_fenrir stand-in, one take per phrase with its own speed.
venv python src/voice.py  -> vo/<id>.wav, vo/align.json"""
import sys, json, re, os, numpy as np
from pathlib import Path
V = Path(__file__).resolve().parent.parent / 'vo'; os.environ['TMP'] = os.environ['TEMP'] = str(V.parent/'tmp')
from scipy.io import wavfile
sys.path.insert(0, r'D:\cluade-animations\nudge-reports\redesign\mascot\rig'); sys.dont_write_bytecode = True
import lipsync as LS, onnxruntime as rt
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
from faster_whisper import WhisperModel
# id, script words (captions), what the voice is given (respelled where needed), speed
L = [
 ('a1', "You never searched for IShowSpeed.", "You never searched for I Show Speed.", 1.0),
 ('a2', "So why do you know his face?", None, .98),
 ('b1', "His Shanghai stream ran more than five and a half hours.", None, 1.1),
 ('b2', "You didn't sit through that.", None, 1.08),
 ('b3', "You didn't have to.", None, .98),
 ('c1', "Somebody else did.", None, .98),
 ('c2', "They cut out a few seconds, the loudest few, and posted it.", None, 1.1),
 ('c3', "Then another account did it.", None, 1.12),
 ('c4', "Then another.", None, 1.12),
 ('d1', "They're called clippers.", None, .98),
 ('d2', "And this can be a paid job.", None, 1.06),
 ('d3', "Digiday says marketers usually pay one to five dollars per thousand views.", "Didji-day says marketers usually pay one to five dollars per thousand views.", 1.1),
 ('e1', "MrBeast?", "Mister Beast?", .98),
 ('e2', "Bloomberg says he has more than a thousand of them.", None, 1.08),
 ('e3', "And the guy who runs one big clipping company still edits for Speed.", "And the guy who runs one big clipping company, still edits for Speed.", 1.1),
 ('f1', "So why does it work?", None, .92),
 ('f2', "Because you never see a campaign.", None, 1.02),
 ('f3', "You see one face, on five different accounts, before lunch.", None, 1.06),
 ('f4', "And your brain goes... huh.", None, .96),
 ('f6', "Everyone's watching this guy.", None, 1.0),
 ('g1', "You didn't find him.", None, .9),
 ('g2', "You got delivered.", None, .84),
]
if __name__ == '__main__':
    pick = [a for a in sys.argv[1:] if a[0] != '-']; fast = '--fast' in sys.argv     # --fast: no whisper check
    tok = Tokenizer()
    for w in () and ('IShowSpeed','I Show Speed','Digiday','Didji-day','Didgy day','clippers','MrBeast','Mister Beast','Shanghai','Huh.'): print(w, '->', tok.phonemize(w, 'en-us'))
    o = rt.SessionOptions(); o.intra_op_num_threads = 6
    k = Kokoro.from_session(rt.InferenceSession(LS.KOKORO+'kokoro-v1.0.onnx', sess_options=o, providers=['CPUExecutionProvider']), LS.KOKORO+'voices-v1.0.bin')
    big = 'small.en' if (Path(LS.WHISPER_ROOT)/'models--Systran--faster-whisper-small.en').exists() else 'base.en'; print(big)
    wm = None if fast else WhisperModel(big, device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True)
    p = V/'align.json'; res = json.loads(p.read_text()) if p.exists() else {}
    for id, txt, say, sp in L:
        if pick and id not in pick: continue
        x = k.create(say or txt, voice='am_fenrir', speed=sp, lang='en-us')[0]
        ix = np.where(abs(x) > .004)[0]; x = x[max(0, ix[0]-1200):ix[-1]+1200]; x = x/abs(x).max()*.9
        wavfile.write(V/f'{id}.wav', 24000, (x*32000).astype('int16'))
        if fast: print(id, round(len(x)/24000, 2), flush=True); continue
        pad = np.concatenate([np.zeros(12000), x, np.zeros(12000)]); wavfile.write(V/'pad.wav', 24000, (pad*32000).astype('int16'))
        dur = len(x)/24000
        plain, _ = wm.transcribe(str(V/'pad.wav'), language='en', condition_on_previous_text=False); heard = ' '.join(s.text.strip() for s in plain)
        segs, _ = wm.transcribe(str(V/'pad.wav'), word_timestamps=True, language='en', initial_prompt=(say or txt), condition_on_previous_text=False)
        w = [(a.word.strip(), round(max(0, float(a.start)-.5), 3), round(min(dur, float(a.end)-.5), 3)) for s in segs for a in s.words]
        e = np.sqrt(np.convolve(x**2, np.ones(1200)/1200, 'same'))[::1200]
        res[id] = dict(dur=round(dur, 3), w=w, env=[int(v*50) for v in e])
        print(f'{id} {dur:.2f}s heard: {heard!r}\n    {w}')
    if fast: sys.exit()
    p.write_text(json.dumps(res))
    print('speech total', round(sum(r['dur'] for r in res.values()), 2))
