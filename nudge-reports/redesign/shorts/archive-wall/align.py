"""owner's ElevenLabs takes -> per-line cuts, word times, voice.wav, voice.json. align.py FILE.mp3"""
import os,sys,re,json,subprocess,difflib,shutil
from pathlib import Path
sys.dont_write_bytecode=True
B=Path(__file__).resolve().parent;sys.path.insert(0,str(B));os.environ.update(TMP=str(B/'clock/tmp'),TEMP=str(B/'clock/tmp'))
from lines import L as ALL
import numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio,pad_or_trim
from faster_whisper.tokenizer import Tokenizer
src=sys.argv[1];wm=WhisperModel('base.en',device='cpu',compute_type='int8',download_root='D:/cluade-animations/models',local_files_only=True)
a16=decode_audio(src,sampling_rate=16000);W=[w for s in wm.transcribe(a16,word_timestamps=True,language='en')[0] for w in s.words]
heard=''.join(w.word for w in W);low=heard.lower()
name='iliad' if 'prime' in low else 'reviews' if 'toaster' in low else 'clock';F=B/name;L=[l[0] for l in ALL[name]];(F/'tmp').mkdir(exist_ok=True,parents=True)
norm=lambda s:re.sub('[^a-z0-9]','',s.lower());S=[(norm(x),i) for i,l in enumerate(L) for x in l.replace('-',' ').split() if norm(x)];H=[(norm(x),w) for w in W for x in w.word.replace('-',' ').split() if norm(x)]
m=difflib.SequenceMatcher(None,[x for x,_ in S],[x for x,_ in H],False);st={};en={}
for a,b,n in m.get_matching_blocks():
    for k in range(n):i=S[a+k][1];w=H[b+k][1];st.setdefault(i,w.start);en[i]=w.end
print(name,round(len(a16)/16000,2),'s\nHEARD',heard)
subprocess.check_call(['ffmpeg','-v','error','-y','-i',src,'-ac','1','-ar','48000','-c:a','pcm_s16le',str(F/'voice.wav')]);sr,x=wavfile.read(F/'voice.wav');x=x/32768
# cut points: quietest 40 ms between neighbouring lines
e=np.convolve(x**2,np.ones(1920)/1920,'same');cut=[0]
for i in range(1,len(L)):
    p,q=en.get(i-1,st.get(i,0)-.6),st.get(i,en.get(i-1,0)+.6);lo,hi=max(cut[-1]+.15,min(p,q)-.3),max(p,q)+.3;s0=int(lo*sr);z=e[s0:int(hi*sr)];g=np.where(z<=z.min()*1.5+1e-9)[0];cut.append((s0+int(np.median(g)))/sr)
cut.append(len(x)/sr);tk=Tokenizer(wm.hf_tokenizer,wm.model.is_multilingual,task='transcribe',language='en');out=[]
for i,t in enumerate(L):
    z=x[int(cut[i]*sr):int(cut[i+1]*sr)];q=np.where(abs(z)>.012)[0];o=max(0,q[0]-480);z=z[o:q[-1]+1400];t0=cut[i]+o/sr;p=F/'tmp'/f'{i}.wav';wavfile.write(p,sr,(z*32000).astype('int16'))
    a=decode_audio(str(p),sampling_rate=16000);f=wm.feature_extractor(a);n=f.shape[-1]-1;r=wm.find_alignment(tk,[tk.encode(' '+t)],wm.encode(pad_or_trim(f[:,:n])),n)[0];g=[]
    for w in r:
        if w['word'].startswith(' ') or not g:g.append([])
        g[-1].append(w)
    ws=[]
    for G in g:
        v=[w for w in G if re.search('[A-Za-z]',w['word'])]
        if v:ws.append([''.join(w['word'] for w in G).strip(),round(t0+float(v[0]['start']),3),round(t0+float(v[-1]['end']),3)])
    ws[0][1]=round(t0+.01,3);out.append(dict(text=t,t0=round(t0,3),t1=round(t0+len(z)/sr,3),words=ws));print(i,round(t0,2),round(t0+len(z)/sr,2),t,'|',' '.join(f'{w[1]:.2f}' for w in ws))
shutil.copy2(src,F/'voice-owner.mp3');json.dump(dict(dur=len(x)/sr,lines=out),open(F/'voice.json','w'),indent=1);(F/'tmp/voice.js').write_text('const VOICE='+(F/'voice.json').read_text())
json.dump([dict(id=str(i),text=l['text'],wav=str(F/'tmp'/f'{i}.wav')) for i,l in enumerate(out)],open(F/'tmp/lines.json','w'))
subprocess.run([sys.executable,'-B','D:/cluade-animations/nudge-reports/redesign/mascot/rig/lipsync.py',str(F/'tmp/lines.json'),str(F/'tmp/lip')],stdout=open(F/'tmp/l.log','w'),stderr=subprocess.STDOUT);print('lip',json.load(open(F/'tmp/lip/visemes.json')).__len__(),[l for l in open(F/'tmp/l.log') if 'note' in l])
