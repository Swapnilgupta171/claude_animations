"""Synthesise the lines (Kokoro am_fenrir), pad, align with whisper, reuse rig/lipsync.visemes_for."""
import sys, json, re, numpy as np
from pathlib import Path
from scipy.io import wavfile
sys.path.insert(0, r'D:\cluade-animations\nudge-reports\redesign\mascot\rig')
import lipsync as LS
import onnxruntime as rt
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
from faster_whisper import WhisperModel
V = Path(__file__).resolve().parent.parent / 'vo'
LINES = [('l1','You never searched for him.',.84),('l2','He is, in your feed anyway.',.84),('l3','One stream.',.8),
 ('l4','Hundreds, of little clips.',.84),('l5','So...',.8),('l6','Who is cutting them?',.8)]
SCRIPT = {'l1':'You never searched for him.','l2':'He is in your feed anyway.','l4':'Hundreds of little clips.','l6':'who is cutting them?'}
k = Kokoro(LS.KOKORO + 'kokoro-v1.0.onnx', LS.KOKORO + 'voices-v1.0.bin'); tok = Tokenizer()
phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w), 'en-us')
wm = WhisperModel('small.en' if (Path(LS.WHISPER_ROOT)/'models--Systran--faster-whisper-small.en').exists() else 'base.en', device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True)
out = []
for i, txt, sp in LINES:
    x = k.create(txt, voice='am_fenrir', speed=sp, lang='en-us')[0]
    ix = np.where(abs(x) > .008)[0]; x = x[max(0, ix[0]-240):ix[-1]+600]; x = x / abs(x).max() * .9
    wavfile.write(V / f'{i}.wav', 24000, (x*32000).astype('int16'))
    pad = np.concatenate([np.zeros(12000), x, np.zeros(12000)]); wavfile.write(V / 'pad.wav', 24000, (pad*32000).astype('int16'))
    tw = SCRIPT.get(i, txt).split(); dur = len(x)/24000
    segs, _ = wm.transcribe(str(V/'pad.wav'), word_timestamps=True, language='en', initial_prompt=' '.join(tw), condition_on_previous_text=False)
    w = [(a.word.strip(), max(0, a.start-.5), min(dur, a.end-.5)) for s in segs for a in s.words]
    ok = len(w) == len(tw)
    print(i, round(dur,2), ok, [(a, round(b,2), round(c,2)) for a,b,c in w])
    e = np.sqrt(np.convolve(x**2, np.ones(1200)/1200, 'same'))[::1200]; print('   env/50ms', ' '.join(str(int(v*50)) for v in e))
    if ok: w = [(t,a,b) for t,(_,a,b) in zip(tw,w)]
    out.append(dict(id=i, dur=dur, words=[[a,round(b,3),round(c,3)] for a,b,c in w], visemes=LS.visemes_for(w, phon, dur)))
json.dump(out, open(V/'visemes.json','w'), indent=1)
