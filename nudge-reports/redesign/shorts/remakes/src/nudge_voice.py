"""D:/faceless-shorts-home/venv/Scripts/python.exe -B src/nudge_voice.py r03 -> voice/<r>.wav + .json + .vis.json from the owner's cloned Nudge voice.
Reads the Chatterbox takes in voice/nudge_<r>/<id>.wav (made with studio/voiceclone/chatterbox/say.py), the script and the gaps in src/lines.py. Prints what Whisper hears for every line."""
import sys,json,re,importlib.util;from pathlib import Path;import numpy as np
P=Path(__file__).resolve().parents[1];S6=P.parent/'format'/'short6'/'src';sys.path.insert(0,str(S6))
def mod(n,f):sp=importlib.util.spec_from_file_location(n,f);m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m);return m
v6=mod('v6',S6/'voice.py');mine=mod('mine',P/'src'/'lines.py');LS=v6.LS;tok=v6.Tokenizer();phon=lambda w:tok.phonemize(re.sub(r"[^A-Za-z']",'',w) or w,'en-us');weight=lambda w:sum(u[2] for u in LS.phone_units(phon(w))) or 1.
wm=v6.WhisperModel('base.en',device='cpu',compute_type='int8',download_root=LS.WHISPER_ROOT,local_files_only=True);tk=v6.WTok(wm.hf_tokenizer,wm.model.is_multilingual,task='transcribe',language='en')
N={'$1,000':2,'1973,':2,'2006.':3,'2012,':2,'2013,':2,'2019,':2};BEAT=mine.BEAT;bare=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower().replace('$1000','a thousand dollar').replace('$1,000','a thousand dollar').replace('$100','a hundred dollars').replace('omelette','omelet').replace('dollars','dollar')).split()
for r in sys.argv[1:]:
    TX={l['id']:l['text'] for l in json.loads((P/'voice'/f'nudge_{r}'/'lines.json').read_text(encoding='utf8'))['lines']};out=[np.zeros(2880)];T=.12;J=[];V=[]
    for id,txt,say,speed,gap,*_ in mine.R[r]:
        say=say or txt;assert say==TX[id],(id,say,TX[id]);sr,x=v6.wavfile.read(P/'voice'/f'nudge_{r}'/f'{id}.wav');assert sr==24000;x=x.astype(np.float64);x=x if x.ndim==1 else x.mean(1)
        x=x/max(1e-6,abs(x).max());sp=v6.sound_spans(x.astype(np.float32));sp=[q for i,q in enumerate(sp) if q[1]-q[0]>.06 or 0<i<len(sp)-1];a,b=sp[0][0],sp[-1][1];x=x[max(0,int((a-.03)*sr)):int((b+.09)*sr)];n=int(.012*sr);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
        q=x[abs(x)>.03];x=x*min(.95/abs(x).max(),.16/np.sqrt((q**2).mean()));f=P/'tmp'/f'n{r}{id}.wav';v6.wavfile.write(f,sr,(x*32000).astype('int16'));d=len(x)/sr
        sw=v6.tidy(v6.align(wm,tk,f,say),x.astype(np.float32),d,weight);W=[];k=0
        for w in txt.split():c=N.get(w,1) if say!=txt else 1;W.append([w,round(T+sw[k][1],3),round(T+sw[k+c-1][2],3)]);k+=c
        # a (beat) inside the line: open the pause before that word to at least the asked length
        if (r,id) in BEAT:
            wi,need=BEAT[(r,id)];t2=W[wi][1]-T;S_=v6.sound_spans(x.astype(np.float32));G=[(p[1],q[0]) for p,q in zip(S_,S_[1:])];g0,g1=min(G,key=lambda g:abs(g[1]-t2)) if G else (0,0)
            if not G or abs(g1-t2)>.4:print(id,'NO PAUSE FOUND for the beat')
            elif need-(g1-g0)>.02:
                add=need-(g1-g0);cs=(g0+g1)/2;c=int(cs*sr);x=np.concatenate([x[:c],np.zeros(int(add*sr)),x[c:]]);d=len(x)/sr;nj=sum(N.get(w,1) if say!=txt else 1 for w in txt.split()[:wi])
                sw=[[w,p+add if i>=nj else p,max(q,g1)+add if i>=nj else min(q,g0+.03),*z] for i,(w,p,q,*z) in enumerate(sw)];sw[nj][1]=max(sw[nj][1],g1+add-.02)
                for q in W[:wi]:q[2]=min(q[2],round(T+g0+.03,3))
                for i,q in enumerate(W[wi:]):q[1]=round((max(q[1],T+g1-.02) if i==0 else q[1])+add,3);q[2]=round(q[2]+add,3)
        assert k==len(sw);h=' '.join(s.text.strip() for s in wm.transcribe(str(f),language='en',condition_on_previous_text=False)[0]);print(id,f'{d:.2f}s','OK   ' if bare(h)==bare(say) else 'CHECK','|',say,'| heard:',h,'| spans',[(round(float(p),2),round(float(q),2)) for p,q in v6.sound_spans(x.astype(np.float32))],flush=True)
        V+=[[round(p+T,3),round(q+T,3),m] for p,q,m in LS.visemes_for(sw,phon,d)];J.append(dict(id=id,t0=round(T,3),t1=round(T+d,3),words=W));g=int(gap*sr);out+=[x,np.zeros(g)];T+=d+g/sr
    out.append(np.zeros(sr));T+=1;v6.wavfile.write(P/'voice'/f'{r}.wav',sr,(np.concatenate(out)*32000).astype('int16'));(P/'voice'/f'{r}.json').write_text(json.dumps(dict(end=round(T,3),lines=J)));(P/'voice'/f'{r}.vis.json').write_text(json.dumps(V));print('==',r,round(T,2),'s')
