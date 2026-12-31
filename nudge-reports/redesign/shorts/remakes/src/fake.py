"""python src/fake.py r01 ... : guessed word times from src/lines.py, only for looking at stills before the real voice exists. Never overwrites a real voice file."""
import sys,json,importlib.util;sp=importlib.util.spec_from_file_location('L','src/lines.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
import os
for r in sys.argv[1:]:
    if os.path.exists(f'voice/{r}.wav'):print(r,'has a real voice');continue
    T=.12;J=[]
    for id,txt,say,_,gap,*_x in m.R[r]:
        t0=T;W=[]
        for k,w in enumerate(txt.split()):
            b=m.BEAT.get((r,id));T+=b[1] if b and b[0]==k else 0;d=.12+.045*len(w);W.append([w,round(T,3),round(T+d,3)]);T+=d+(.25 if w[-1] in '.?' else 0)
        J.append(dict(id=id,t0=t0,t1=T,words=W));T+=gap
    json.dump(dict(end=T+1,lines=J),open(f'voice/{r}.json','w'));json.dump([[0,.1,'closed'],[.1,T,'wide']],open(f'voice/{r}.vis.json','w'));print(r,round(T+1,1))
