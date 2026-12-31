"""mix.py REEL -> REEL/tmp/mix.wav: owner's voice + our own code-made groove + Wyzowl CC0 effects, -15 LUFS"""
import sys,json,wave,subprocess
from pathlib import Path
import numpy as np
sys.dont_write_bytecode=True;P=Path(__file__).resolve().parent/sys.argv[1];sys.path.insert(0,str(P));KIT=Path(r'D:\cluade-animations\studio\sfx\wyzowl');SR=48000
from acting import DUR,CUES,GROOVE,CHORDS
V=json.loads((P/'voice.json').read_text())['lines'];w=lambda i,j:V[i]['words'][j][1]
S={s['id']:s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']}
R=np.random.default_rng(7);hz=lambda n:440*2**((n-69)/12);T=lambda d:np.arange(int(SR*d))/SR
def bed():
    b=np.zeros(int(SR*(DUR+4)));beat=60/104
    def add(t,x):i=int(t*SR);b[i:i+len(x)]+=x[:len(b)-i]
    pl=lambda f,d,a,k:(lambda t:a*np.exp(-k*t)*np.minimum(1,t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))(T(d))
    ke=lambda f,d,a:(lambda t:a*np.exp(-2.6*t)*np.minimum(1,t*200)*(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-6*t)))(T(d))
    ns=lambda n:np.diff(R.normal(size=n+1))
    def snap(a):t=T(.09);return a*ns(len(t))*np.exp(-55*t)
    def shk(a):t=T(.05);return a*ns(len(t))*np.exp(-70*t)*np.minimum(1,t*900)
    def kick(a):t=T(.18);return a*np.sin(2*np.pi*(50*t+3*(1-np.exp(-30*t))))*np.exp(-14*t)
    prog=[(33,[57,60,64,67]),(38,[57,60,62,65]),(31,[55,59,62,65]),(36,[55,60,64,67])]
    def groove(a,z,full):
        k=0
        while a+k*beat/2<z:
            q=k%8;root,ch=prog[(k//8)%4];t=a+k*beat/2+(.03 if k%2 else 0)
            add(t,shk(.05 if k%2 else .03))
            if q in(0,3,5):add(t,pl(hz(root+12+(7 if q==5 else 0)),.4,.36 if full else .26,7))
            if full and q in(0,5):add(t,kick(.4))
            if q in(2,6):add(t,snap(.2 if full else .1))
            if q in(1,4,7):[add(t+.008*i,ke(hz(c+(12 if q==7 else 0)),.6,.05)) for i,c in enumerate(ch[1:])]
            k+=1
    def cut(a,z=None,f=1400):i=int(a*SR);b[i-f:i]*=np.linspace(1,0,f);b[i:]=0
    for a,z,full in GROOVE:groove(a,z,full);cut(z)
    for t,notes in CHORDS:[add(t+.02*i,ke(hz(c),2.6,.08)) for i,c in enumerate(notes)]
    b=b[:int(SR*DUR)];b[-2400:]*=np.linspace(1,0,2400);return b/abs(b).max()*.6
with wave.open(str(P/'tmp/bed.wav'),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((bed()*32767).astype('<i2').tobytes())
st='aformat=sample_rates=48000:channel_layouts=stereo';inp=['-i',str(P/'tmp/bed.wav'),'-i',str(P/'voice.wav')]
f=[f'[1:a]{st},apad=whole_dur={DUR},asplit[v][k]',f'[0:a]volume=-8dB,{st}[b0]','[b0][k]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]'];lab='[v][b]'
for i,(t,n,db) in enumerate(CUES,2):
    s=S[n];inp+=['-i',str(KIT/s['file'])];d=max(0,round((t-s['sync']['at'])*1000));cl=',atrim=0:2.4,afade=t=out:st=2:d=0.4' if n=='time-clock' else ''
    f.append(f'[{i}:a]{st}{cl},adelay={d}|{d},volume={db+4}dB[s{i}]');lab+=f'[s{i}]'
G=0.
for _ in range(4):
    flt=';'.join(f+[lab+f'amix=inputs={len(CUES)+2}:normalize=0:duration=longest,apad,atrim=0:{DUR},volume={G:.2f}dB,alimiter=limit=0.8:level=0:attack=2:release=60[o]'])
    subprocess.check_call(['ffmpeg','-v','error','-y',*inp,'-filter_complex',flt,'-map','[o]','-ar','48000',str(P/'tmp/mix.wav')])
    e=subprocess.run(['ffmpeg','-hide_banner','-i',str(P/'tmp/mix.wav'),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1]
    I=float(e.split('I:')[1].split('LUFS')[0]);print('LUFS',I,'peak',e.split('Peak:')[-1].split('dB')[0].strip())
    if abs(I+15)<.3:break
    G+=-15-I
