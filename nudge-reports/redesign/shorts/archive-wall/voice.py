"""Stand-in voice (Kokoro am_fenrir) + word times for the Nudge Reports motion test. Run with the faceless-shorts venv."""
import os,sys,re,json
from pathlib import Path
sys.dont_write_bytecode=True
B=Path(__file__).resolve().parent;NAME=sys.argv[1];F=B/NAME;sys.path.insert(0,str(B))
os.environ.update(TMP=str(F/'tmp'),TEMP=str(F/'tmp'))
import numpy as np
from scipy.io import wavfile
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio,pad_or_trim
from faster_whisper.tokenizer import Tokenizer
SR=24000
# text, speed, silence after (s)
from lines import L as ALL
L=ALL[NAME]
kok=Kokoro("D:/faceless-shorts-home/kokoro/kokoro-v1.0.onnx","D:/faceless-shorts-home/kokoro/voices-v1.0.bin")
wm=WhisperModel('base.en',device='cpu',compute_type='int8',download_root='D:/cluade-animations/models',local_files_only=True)
tk=Tokenizer(wm.hf_tokenizer,wm.model.is_multilingual,task='transcribe',language='en')
out=[];t=.75;audio=[np.zeros(int(t*SR))]
for i,(txt,sp,gap) in enumerate(L):
    x=kok.create(txt,voice='am_fenrir',speed=sp,lang='en-us')[0]
    ix=np.where(abs(x)>.008)[0];x=x[max(0,ix[0]-240):ix[-1]+600];x=x/max(.3,abs(x).max())*.9
    p=F/'tmp'/f'{i}.wav';wavfile.write(p,SR,(x*32000).astype('int16'))
    heard=' '.join(s.text.strip() for s in wm.transcribe(str(p),language='en')[0])
    a=decode_audio(str(p),sampling_rate=16000);f=wm.feature_extractor(a);n=f.shape[-1]-1
    r=wm.find_alignment(tk,[tk.encode(' '+txt)],wm.encode(pad_or_trim(f[:,:n])),n)[0]
    g=[]
    for w in r:
        if w['word'].startswith(' ') or not g:g.append([])
        g[-1].append(w)
    ws=[]
    for q in g:
        v=[w for w in q if re.search('[A-Za-z]',w['word'])]
        if v:ws.append([''.join(w['word'] for w in q).strip(),round(t+float(v[0]['start']),3),round(t+float(v[-1]['end']),3)])
    ws[0][1]=round(t+.01,3)
    d=len(x)/SR;out.append(dict(text=txt,t0=round(t,3),t1=round(t+d,3),words=ws));print(round(t,2),round(t+d,2),heard,[(w[0],round(w[1],2)) for w in ws])
    audio+=[x,np.zeros(int(gap*SR))];t+=d+int(gap*SR)/SR
A=np.concatenate(audio+[np.zeros(int(.6*SR))]);wavfile.write(F/'voice.wav',SR,(A*32000).astype('int16'))
json.dump(dict(dur=len(A)/SR,lines=out),open(F/'voice.json','w'),indent=1);print('total',len(A)/SR)

(F/'tmp/voice.js').write_text('const VOICE='+(F/'voice.json').read_text())
json.dump([dict(id=str(i),text=l['text'],wav=str(F/'tmp'/f'{i}.wav')) for i,l in enumerate(out)],open(F/'tmp/lines.json','w'))
