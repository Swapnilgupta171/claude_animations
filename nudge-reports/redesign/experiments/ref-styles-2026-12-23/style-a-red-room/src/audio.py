"""Style A sound: noir lounge at 57.5 bpm, tremolo electric piano, upright bass, heartbeat."""
import sys; sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[2]/'tools')); sys.dont_write_bytecode=True
from audiolib import *
H=Path(__file__).resolve().parents[1]
v,words,T=cut_voice('short4',[(0,16.0667),(28.5667,44.86)],2.3)
(H/'src/words.js').write_text('window.WORDS='+json.dumps(words)+';window.TOTAL='+str(round(T,3))+';',encoding='utf8')
m=np.zeros(len(v)); b=60/57.5; ch=[(38,[62,65,69,72]),(34,[62,65,70,74]),(31,[62,67,70,74]),(33,[61,64,67,73])]
i=0;t=0
while t<T:
    root,c=ch[(i//4)%4]
    if i%4==0:
        for n in c: put(m,note(n-12,4*b+.4,'pad'),t,.10)
        put(m,note(root,2.2*b,'bass'),t,.42)
    if i%4==2: put(m,note(root+7,1.5*b,'bass'),t,.28)
    put(m,note(c[[0,2,3,1][i%4]],2.4,'ep'),t,.2); put(m,note(c[[2,3,1,2][i%4]]+12,1.8,'ep'),t+b*.5,.09)
    put(m,lp(kick(),160),t,.34); put(m,lp(kick(),160),t+.24,.18); put(m,hat(.05),t+b*.5,.03)
    i+=1;t+=b
m=verb(m,2.4,.38)+lp(rng.standard_normal(len(v)),700)*.012
fx=np.zeros(len(v))
sfx(fx,[(.02,'boom-hit-medium',-12),(2.45,'digital-static',-24),(3.63,'boom-hit-soft',-14),(3.63,'whoosh-slow-soft',-20),(6.83,'impact-deep-soft',-16),(8.6,'digital-blip-subtle',-24),
 (9.67,'boom-hit-soft',-15),(10.43,'click-latch-firm',-9),(11.5,'mechanical-latch-heavy',-12),(12.3,'money-register',-15),
 (13.0,'click-rocker-firm',-10),(16.07,'boom-hit-soft',-13),(17.83,'whoosh-slow-soft',-20),(20.6,'cinematic-slam-big',-11),(19.6,'reverse-whoosh-long-soft',-19),
 (24.07,'click-rocker-medium',-12),(24.38,'click-rocker-firm',-10),(24.72,'click-rocker-medium',-12),(25.3,'digital-static',-24),(27.55,'mechanical-latch-light',-16),
 (28.4,'riser-1s-soft',-20),(29.63,'boom-hit-strong',-10),(32.5,'boom-drop-soft',-13)])
mix(v,m,verb(fx,1.2,.2),H/'audio/mix.mp3',-18,[(29.05,29.6)])
print('A',round(T,2),len(words))
