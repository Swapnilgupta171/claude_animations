"""D:/faceless-shorts-home/venv/Scripts/python.exe -B src/voice.py [r01 ...] -> voice/<r>.wav (24k) + voice/<r>.json {end, lines:[{id,t0,t1,words:[[w,a,b]]}]}. Stand-in Kokoro voice; reads Short 6's voice step, changes nothing there."""
import sys, json, importlib.util, re
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent.parent; S6 = P.parent/'format'/'short6'/'src'
sys.path.insert(0, str(S6)); sp = importlib.util.spec_from_file_location('v6', S6/'voice.py'); v6 = importlib.util.module_from_spec(sp); sp.loader.exec_module(v6)
sp = importlib.util.spec_from_file_location('mine', P/'src'/'lines.py'); mine = importlib.util.module_from_spec(sp); sp.loader.exec_module(mine)
LS = v6.LS; tok = v6.Tokenizer(); phon = lambda w: tok.phonemize(re.sub(r"[^A-Za-z']", '', w) or w, 'en-us'); weight = lambda w: sum(u[2] for u in LS.phone_units(phon(w))) or 1.
kok = v6.Kokoro.from_session(v6.rt.InferenceSession(LS.KOKORO+'kokoro-v1.0.onnx', providers=['CPUExecutionProvider']), LS.KOKORO+'voices-v1.0.bin')
wm = v6.WhisperModel('base.en', device='cpu', compute_type='int8', download_root=LS.WHISPER_ROOT, local_files_only=True); tk = v6.WTok(wm.hf_tokenizer, wm.model.is_multilingual, task='transcribe', language='en')
# written token -> number of spoken tokens it stands for
N = {'$1,000': 2, '$250,000': 6, '2.7': 3, '24': 2, '1973,': 3, '200': 2, '2012,': 2, '70': 1, '2009': 3, 'Grande,': 2, 'Venti.': 2}
for r in sys.argv[1:] or mine.R:
    out = [np.zeros(int(.12*24000))]; T = .12; J = []
    for id, txt, say, speed, gap, *vo in mine.R[r]:
        say = say or txt; x = kok.create(say, voice=vo[0] if vo else 'am_fenrir', speed=speed, lang='en-us')[0]; ix = np.where(abs(x) > .008)[0]; x = x[max(0, ix[0]-240):ix[-1]+600]; x = x/max(.3, abs(x).max())*.9
        f = P/'tmp'/f'{r}{id}.wav'; v6.wavfile.write(f, 24000, (x*32000).astype('int16')); d = len(x)/24000
        sw = v6.tidy(v6.align(wm, tk, f, say), x.astype(np.float32), d, weight); W = []; k = 0
        for w in txt.split():
            n = N.get(w, 1) if say != txt else 1; W.append([w, round(T+sw[k][1], 3), round(T+sw[k+n-1][2], 3)]); k += n
        assert k == len(sw), (r, id, k, sw)
        segs, _ = wm.transcribe(str(f), language='en'); print(r, id, f'{d:.2f}', ' '.join(s.text.strip() for s in segs), flush=True)
        J.append(dict(id=id, t0=round(T, 3), t1=round(T+d, 3), words=W)); out += [x, np.zeros(int(gap*24000))]; T += d+int(gap*24000)/24000
    out.append(np.zeros(int(1.0*24000))); T += 1.0
    v6.wavfile.write(P/'voice'/f'{r}.wav', 24000, (np.concatenate(out)*32000).astype('int16')); (P/'voice'/f'{r}.json').write_text(json.dumps(dict(end=round(T, 3), lines=J)))
    print('==', r, round(T, 2), 's', flush=True)
