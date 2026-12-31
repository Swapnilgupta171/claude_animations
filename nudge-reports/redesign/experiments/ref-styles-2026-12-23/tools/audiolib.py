"""Small numpy sound kit for the two style samples: voice cut-down, code-made music, Wyzowl CC0 SFX, ducked mix."""
import json, wave, subprocess, numpy as np
from pathlib import Path
SR=48000; ROOT=Path('D:/cluade-animations'); SFX=ROOT/'studio/sfx/wyzowl'
FMT=ROOT/'nudge-reports/redesign/shorts/format'
rng=np.random.default_rng(7)
def rd(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).astype(np.float64)
def cut_voice(short,parts,tail):
    """parts: [(from,to)] in the source short. Returns voice, words[[text,t0,t1]], total"""
    tl=json.loads((FMT/short/'timeline.json').read_text(encoding='utf8')); v=rd(FMT/short/'assets/voice.wav'); out=[];words=[];at=0
    for a,b in parts:
        x=v[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); out.append(x)
        for s in tl['shots']:
            for w in s['words']:
                t=s['t0']+w[1]
                if a-.001<=t<b: words.append([w[0],round(t-a+at,3),round(s['t0']+w[2]-a+at,3)])
        at+=len(x)/SR
    total=at+tail; v=np.concatenate(out); return np.pad(v,(0,int(total*SR)-len(v))),words,total
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def put(buf,x,t,g=1.):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*g
def lp(x,fc):  # fft low-pass, soft slope
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); f[0]=1e-6; return np.fft.irfft(X/(1+(fc/f)**4),len(x))
def verb(x,d=1.6,wet=.3,fc=4200):
    n=int(d*2*SR); ir=lp(rng.standard_normal(n)*np.exp(-np.arange(n)/SR/(d/3)),fc); ir/=np.sqrt((ir**2).sum())
    m=len(x)+n; return x+wet*np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:len(x)]
def hz(m): return 440*2**((m-69)/12)
def note(m,dur,kind='ep'):
    n=int(dur*SR); t=np.arange(n)/SR; f=hz(m)
    if kind=='ep': return np.sin(2*np.pi*f*t+1.6*np.exp(-t/.35)*np.sin(2*np.pi*f*2*t))*env(n,.006,dur*.45)*(1-.28*(1+np.sin(2*np.pi*5.2*t))/2)
    if kind=='bass': return np.tanh(1.7*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t/.12)))*env(n,.008,dur*.5)
    if kind=='pad':
        x=sum(np.sin(2*np.pi*f*(1+d)*t+p) for d,p in((-.003,0),(.002,1),(.0045,2)))/3+.25*np.sin(2*np.pi*f*2.003*t); a=min(.9,dur*.35)
        return x*np.minimum(1,t/a)*np.minimum(1,(dur-t)/a)
def kick(): n=int(.38*SR); t=np.arange(n)/SR; return np.tanh(2.2*np.sin(2*np.pi*(46*t+5.5*(1-np.exp(-t/.032)))))*np.exp(-t/.13)
def snare():
    n=int(.24*SR); t=np.arange(n)/SR; return (.75*hp(rng.standard_normal(n),1500)*np.exp(-t/.06)+.6*np.sin(2*np.pi*190*t)*np.exp(-t/.045))
def hat(o=.022): n=int(.12*SR); t=np.arange(n)/SR; return hp(rng.standard_normal(n),7500)*np.exp(-t/o)
CAT={s['id']:s for s in json.loads((SFX/'sounds.json').read_text(encoding='utf8')).get('sounds',[])} if (SFX/'sounds.json').exists() else {}
def sfx(buf,cues):
    for t,name,db in cues:
        p=next(SFX.glob(f'sounds/*/{name}.wav')); x=rd(p); s=CAT.get(name,{}); sync=s.get('sync_s',s.get('sync',0)); 
        if isinstance(sync,dict): sync=next((v for v in sync.values() if isinstance(v,(int,float))),0)
        x=x/max(1e-6,abs(x).max()); put(buf,x,t-float(sync or 0),10**(db/20))
def mix(voice,music,fx,out,music_db=-17,drops=()):
    e=np.sqrt(np.convolve(voice**2,np.ones(4800)/4800,'same')); duck=1-.55*np.clip(e/.05,0,1); k=np.ones(9600)/9600; duck=np.convolve(duck,k,'same')
    g=np.ones(len(voice))
    for a,b in drops: g[int(a*SR):int(b*SR)]=0
    g=np.convolve(g,np.ones(2400)/2400,'same')
    m=music/abs(music).max()*10**((music_db+11)/20); v=voice/abs(voice).max()*.8
    x=v+m*duck*g+fx; x=np.tanh(x*1.05)
    n=int(.7*SR); x[-n:]*=np.linspace(1,0,n)
    w=out.with_suffix('.wav')
    with wave.open(str(w),'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x,-1,1)*32000).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(w),'-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','-b:a','192k',str(out)],check=True); w.unlink()
