"""D:/faceless-shorts-home/venv/Scripts/python.exe -B src/cutstart.py r08 e 1 : drop the first N sounds of a recorded line (stray noise before the words). The untouched take is kept in voice/nudge_<r>/takes/"""
import sys,shutil,importlib.util;from pathlib import Path;import numpy as np
P=Path(__file__).resolve().parents[1];S6=P.parent/'format'/'short6'/'src';sys.path.insert(0,str(S6));sp=importlib.util.spec_from_file_location('v6',S6/'voice.py');v6=importlib.util.module_from_spec(sp);sp.loader.exec_module(v6)
r,i,n=sys.argv[1],sys.argv[2],int(sys.argv[3]);f=P/'voice'/f'nudge_{r}'/f'{i}.wav';k=f.parent/'takes';k.mkdir(exist_ok=True);o=k/f'{i}_7.wav'
if not o.exists():shutil.copy2(f,o)
sr,x=v6.wavfile.read(o);y=x.astype(np.float32);y=y/abs(y).max();S=v6.sound_spans(y);print([(round(float(a),2),round(float(b),2)) for a,b in S]);c=(S[n-1][1]+S[n][0])/2;v6.wavfile.write(f,sr,x[int(c*sr):]);print('cut at',round(float(c),2))
