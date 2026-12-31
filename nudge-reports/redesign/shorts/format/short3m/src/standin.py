"""Stand-in voice (local Kokoro) for the new Short 3 -> voice/standin.wav + voice/standin.words.json (exact word times).
D:/faceless-shorts-home/venv/Scripts/python.exe -B src/standin.py    Reads Short 6's voice step, changes nothing there."""
import sys, json, importlib.util, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; S6 = P.parent/'short6'/'src'
sys.path.insert(0, str(S6)); sp = importlib.util.spec_from_file_location('v6', S6/'voice.py'); v6 = importlib.util.module_from_spec(sp); sp.loader.exec_module(v6)
sp = importlib.util.spec_from_file_location('mine', P/'src'/'voice.py'); mine = importlib.util.module_from_spec(sp); sp.loader.exec_module(mine)
LS = v6.LS; tok = v6.Tokenizer(); phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w) or w, 'en-us'); weight = lambda w: sum(u[2] for u in LS.phone_units(phon(w))) or 1.
kok = v6.Kokoro.from_session(v6.rt.InferenceSession(LS.KOKORO+'kokoro-v1.0.onnx', providers=['CPUExecutionProvider']), LS.KOKORO+'voices-v1.0.bin')
wm = v6.WhisperModel('base.en', device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True); tk = v6.WTok(wm.hf_tokenizer, wm.model.is_multilingual, task='transcribe', language='en')
out = [np.zeros(int(.15*24000))]; T = .15; W = []
for id, txt, say, speed, gap in mine.L4:
    say = say or txt; x = kok.create(say, voice='am_fenrir', speed=speed, lang='en-us')[0]; ix = np.where(abs(x) > .008)[0]; x = x[max(0, ix[0]-240):ix[-1]+600]; x = x/max(.3, abs(x).max())*.9
    f = P/'tmp'/f'{id}.wav'; v6.wavfile.write(f, 24000, (x*32000).astype('int16')); d = len(x)/24000
    sw = v6.tidy(v6.align(wm, tk, f, say), x.astype(np.float32), d, weight); ws = txt.split(); segs, _ = wm.transcribe(str(f), language='en'); heard = ' '.join(s.text.strip() for s in segs)
    if id == 'a1': sw = [['IShowSpeed.', sw[0][1], sw[-1][2]]]
    if id == 'a2': sw = sw[:2]+[['well-mannered', sw[2][1], sw[3][2]]]+sw[4:]
    assert len(sw) == len(ws), (id, sw)
    W += [[w, round(T+a, 3), round(T+b, 3), id] for w, (_, a, b) in zip(ws, sw)]; out += [x, np.zeros(int(gap*24000))]; T += d+int(gap*24000)/24000; print(id, f'{d:.2f}', heard)
v6.wavfile.write(P/'voice'/'standin.wav', 24000, (np.concatenate(out)*32000).astype('int16')); (P/'voice'/'standin.words.json').write_text(json.dumps(W)); print('total', round(T, 2))
