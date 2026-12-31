"""Nudge as narrator, shared. nudge.py REEL stops | nudge.py REEL frames PART PARTS | nudge.py REEL at t t ...  Reads REEL/acting.py; uses the owner's rig read-only."""
import sys,json;sys.dont_write_bytecode=True
from pathlib import Path
F=Path(__file__).resolve().parent/sys.argv.pop(1);sys.path.insert(0,str(F));sys.path.insert(0,'D:/cluade-animations/nudge-reports/redesign/mascot/rig')
V=json.loads((F/'voice.json').read_text(encoding='utf8'))['lines'];FPS=30
from acting import DUR,STOPS,A,BL,BIG
def facing(t):
    f=1
    for a,b,_,_,_,d,*_ in STOPS:
        if t>=(a+b)/2:f=d
    return f
def main():
    from rig import Rig,ease
    vis=json.loads((F/'tmp/lip/visemes.json').read_text())
    def mouth(t):
        for l,v in zip(V,vis):
            u=t-l['t0']+.02
            if 0<=u<v['dur']:return next((m for a,b,m in v['visemes'] if a<=u<b),'closed')
    def st(t):
        s=dict(pose='neutral',look='viewer',hands={},brow=0,hat=0);prev=tk=None
        for k,c in A:
            if k>t:break
            if 'look' in c:prev,tk=s['look'],k
            s.update(c)
        v=lambda l:(0,.05) if l=='viewer' else l
        u=ease(min(1,(t-tk)/.22));a,b=v(prev),v(s['look']);s['look']=[a[i]+(b[i]-a[i])*u for i in(0,1)];return s
    def bl(t):
        for b in BL:
            u=(t-b)/.2
            if 0<=u<=1:return 1. if .3<u<.5 else(u/.3 if u<=.3 else 1-(u-.5)/.5)
        return 0.
    N=int(DUR*FPS);O=F/'tmp/n';O.mkdir(exist_ok=True)
    if sys.argv[1]=='at':fr=[int(round(float(x)*FPS)) for x in sys.argv[2:]]
    else:k,n=map(int,sys.argv[2:4]);fr=range(k*N//n,(k+1)*N//n)
    R={}
    for i in fr:
        t=i/FPS;s=st(t);big=any(a<=t<b for a,b in BIG);sc=.9 if big else .5;r=R.setdefault(sc,Rig(scale=sc));L=s['look'];d=facing(t)
        im=r.render_frame(s['pose'],mouth=mouth(t),eyes=dict(look=(max(-1,min(1,L[0]*d)),L[1]),blink=bl(t),brow=s['brow']),costume=[[],['fedora'],['fedora','magnifier']][s['hat']],hands=s['hands'],t=t,mouth_boost=1. if big else 1.2)
        r.sticker(im,14 if big else 9).save(O/f'{i:04d}.png',compress_level=1)
    print('nudge',len(fr),im.size)
if sys.argv[1]=='stops':(F/'tmp/nudge.js').write_text('const NS='+json.dumps(STOPS)+',NP='+json.dumps([k for k,c in A if 'pose' in c and k>0])+';')
else:main()
