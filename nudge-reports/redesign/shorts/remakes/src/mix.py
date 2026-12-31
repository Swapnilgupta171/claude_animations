"""python src/mix.py r01 [...] : voice + our own generated light groove + Wyzowl CC0 effects -> voice/<r>.mix.wav, about -15 LUFS.
Cues come from the page (out/<r>.cues.json, written by src/shots.py): [seconds, sound id, dB]; turns = the scenes where the beat stops for a moment first."""
import json,subprocess,sys,wave;from pathlib import Path;import numpy as np
P=Path(__file__).resolve().parent.parent;KIT=Path(r'D:\cluade-animations\studio\sfx\wyzowl');SR=48000;S={s['id']:s for s in json.loads((KIT/'sounds.json').read_text(encoding='utf8'))['sounds']};GAIN=6
hz=lambda n:440*2**((n-69)/12)
MOOD={'r01':(98,0),'r02':(96,-2),'r03':(92,0),'r04':(112,2),'r05':(104,0),'r06':(100,-3),'r07':(100,2),'r08':(94,-1),'r09':(96,1),'r10':(102,0),'r11':(100,0),'r12':(104,2),'r13':(110,-1),'r14':(92,1),'r15':(100,-2),'r16':(106,0),'r17':(94,2),'r18':(104,1),'r19':(98,0),'r20':(108,-1)}
PROG=[(36,[60,64,67,71]),(33,[57,60,64,67]),(29,[57,60,64,65]),(31,[55,59,62,67])];DARK=[(33,[57,60,64]),(29,[57,60,65]),(31,[55,59,62]),(28,[55,59,64])]
def bed(r,D,turns):
    bpm,tr=MOOD[r[:3]];beat=60/bpm;R=np.random.default_rng(int(r[1:3]));b=np.zeros(int(SR*(D+4)))
    def add(t,x):
        i=int(t*SR);b[i:i+len(x)]+=x[:max(0,len(b)-i)]
    T=lambda d:np.arange(int(SR*d))/SR
    def shk(a):t=T(.06);return a*np.diff(R.normal(size=len(t)+1))*np.exp(-60*t)*np.minimum(1,t*900)
    def rim(a):t=T(.05);return a*(np.sin(2*np.pi*1700*t)*.6+np.diff(R.normal(size=len(t)+1))*.4)*np.exp(-90*t)
    def kick(a):t=T(.18);return a*np.sin(2*np.pi*(50*t+3*(1-np.exp(-30*t))))*np.exp(-14*t)
    def pl(f,d,a,k):t=T(d);return a*np.exp(-k*t)*np.minimum(1,t*400)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
    def mar(f,a):t=T(.5);return a*np.exp(-9*t)*np.minimum(1,t*600)*(np.sin(2*np.pi*f*t)+.25*np.sin(8*np.pi*f*t)*np.exp(-30*t))
    last=turns[-1] if turns else D*.8;k=0
    while k*beat/2<D-.6:
        t=k*beat/2;bar,q=k//8,k%8;m='light' if t<D*.12 else 'dark' if .55*last<t<last else 'full';root,ch=(DARK if m=='dark' else PROG)[bar%4];root+=tr;ch=[c+tr for c in ch];add(t,shk(.05 if q%2 else .035))
        if q in((0,4)if m=='dark'else(0,3,6)):add(t,pl(hz(root+12),.45,.33 if m!='light' else .24,7))
        if m=='full' and q in(0,4):add(t,kick(.38))
        if q in(2,6) and m!='dark':add(t,rim(.1))
        if q in((1,5)if m=='dark'else(1,3,4,6,7)):add(t,mar(hz(ch[(q*3+bar)%len(ch)]+12),.075))
        k+=1
    for x in turns:
        i=int(x*SR);a=max(0,i-int(.45*SR));b[a:a+900]*=np.linspace(1,0,900);b[a+900:i]=0
    i=int((D-.55)*SR);b[i:]=0
    for j,c in enumerate([60,64,67,71]):t=T(2.2);add(D-.55+.03*j,.06*np.exp(-3*t)*np.minimum(1,t*200)*np.sin(2*np.pi*hz(c+tr)*t))
    return b[:int(SR*(D+.9))]/abs(b).max()*.6
def main(r):
    J=json.loads((P/'out'/f'{r}.cues.json').read_text());D=J['total'];B=P/'tmp'/f'{r}.bed.wav'
    with wave.open(str(B),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(bed(r,D,J['turns']),-1,1)*32767).astype('<i2').tobytes())
    st='aformat=sample_rates=48000:channel_layouts=stereo';inp=['-i',str(B),'-i',str(P/'voice'/f'{r[:3]}.wav')];f=[f'[1:a]{st},apad,asplit[v][key]',f'[0:a]volume=-11dB,{st}[b0]','[b0][key]sidechaincompress=threshold=0.04:ratio=4:attack=10:release=220[b]'];lab=['[v]','[b]']
    for i,(t,n,db) in enumerate(J['cues'],2):
        s=S[n];d=max(0,round((t-s['sync']['at'])*1000));inp+=['-i',str(KIT/s['file'])];f.append(f'[{i}:a]{st},adelay={d}|{d},volume={db+GAIN}dB[s{i}]');lab.append(f'[s{i}]')
    f.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,atrim=0:{D},volume={{G}}dB,alimiter=limit=0.8:level=0:attack=2:release=60[out]');G=0.;o=P/'voice'/f'{r}.mix.wav'
    for _ in range(3):
        subprocess.check_call(['ffmpeg','-loglevel','error','-y',*inp,'-filter_complex',';'.join(f).replace('{G}',f'{G:.2f}'),'-map','[out]','-ar','48000',str(o)])
        e=subprocess.run(['ffmpeg','-hide_banner','-i',str(o),'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(e.split('I:')[-1].split('LUFS')[0])
        if abs(I+15)<.3:break
        G+=-15-I
    print(r,'LUFS',I,'len',round(D,2),len(J['cues']),'sounds',flush=True)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:list(ex.map(main,sys.argv[1:]))
