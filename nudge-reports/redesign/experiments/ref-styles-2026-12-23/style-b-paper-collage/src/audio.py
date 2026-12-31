"""Style B sound: dusty 90 bpm boom-bap, paper slaps and marker strokes."""
import sys; sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[2]/'tools')); sys.dont_write_bytecode=True
from audiolib import *
H=Path(__file__).resolve().parents[1]
v,words,T=cut_voice('preview1',[(0,21.5333),(33.0333,40.4333),(43.7,47.7)],2.2)
(H/'src/words.js').write_text('window.WORDS='+json.dumps(words)+';window.TOTAL='+str(round(T,3))+';',encoding='utf8')
m=np.zeros(len(v)); b=60/90; k,s,h=kick(),snare(),hat(); t=0;i=0
bl=[(28,0),(28,.75),(31,2.5),(33,3),(26,4),(26,4.75),(28,6),(31,7)]
while t<T:
    q=i%4
    put(m,h,t,.10); put(m,h,t+b*.56,.07); put(m,hat(.012),t+b*.28,.03)
    if q in(1,3): put(m,s,t,.42)
    if q==0: put(m,k,t,.85)
    if q==2: put(m,k,t+b*.5,.7)
    if i%8==5: put(m,k,t+b*.75,.45)
    if i%8==0:
        for n,o in bl: put(m,note(n+12,b*1.1,'bass'),t+o*b,.38)
        for o,c in((0,[64,67,71,74]),(1.5,[64,67,71,74]),(4,[62,66,69,73]),(5.5,[62,66,69,74])):
            for n in c: put(m,lp(note(n,.55,'ep'),1900),t+o*b,.12)
    i+=1;t+=b
cr=np.zeros(len(v)); idx=rng.integers(0,len(v),int(T*14)); cr[idx]=rng.uniform(-1,1,len(idx))*.5
m=np.tanh(m*1.3)+lp(cr,6000)*.5+lp(rng.standard_normal(len(v)),3000)*.006
import re
W=lambda w,n=0:[x[1] for x in words if re.sub(r'\W','',x[0]).lower()==w][n]
fx=np.zeros(len(v)); P='impact-medium-firm'; Q='impact-heavy-firm'
sfx(fx,[(.03,'impact-heavy-soft',-10),(W('searched'),P,-10),(W('ishowspeed'),Q,-8),(2.52,'whoosh-medium-medium',-14),(2.7,'impact-heavy-hard',-8),(W('face'),'writing-marker-draw',-12),
 (4.42,'whoosh-medium-medium',-14),(W('shanghai'),P,-11),(W('five'),'impact-heavy-hard',-8),(W('hours'),P,-11),(7.6,'whoosh-medium-soft',-14),(W('sit'),P,-11),(W('have'),P,-12),
 (10.7,'whoosh-medium-hard',-14),(W('else'),Q,-8),(12.45,'whoosh-fast-medium',-14),(W('cut'),'click-clip-firm',-8),(12.96,'click-clip-firm',-9),(W('loudest'),Q,-8),(W('posted'),P,-10),
 (15.88,'whoosh-fast-medium',-13),(W('another'),P,-9),(W('another',1),P,-8),(18.5,'whoosh-medium-hard',-13),(W('clippers'),'cinematic-drum-big',-9),(W('paid'),Q,-8),(20.9,'writing-marker-draw',-13),
 (21.5,'reverse-whoosh-short-strong',-15),(W('why',1),'impact-heavy-hard',-8),(23.3,'whoosh-medium-medium',-14),(W('campaign'),Q,-9),(25.25,'swish-hard',-10),
 *[(25.95+j*.36,P,-9) for j in range(5)],(W('lunch'),Q,-9),(28.9,'whoosh-medium-medium',-13),(W('find'),P,-9),(W('delivered'),'cinematic-slam-big',-8),(31.6,'writing-marker-draw',-13),(32.9,'whoosh-medium-medium',-14),(33.2,P,-10),(33.6,'writing-marker-draw',-13)])
mix(v,m,verb(fx,.5,.08),H/'audio/mix.mp3',-16,[(22.95,23.36),(30.05,30.42)])
print('B',round(T,2),len(words))
