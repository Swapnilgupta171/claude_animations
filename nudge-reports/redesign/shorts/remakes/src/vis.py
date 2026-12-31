"""D:/faceless-shorts-home/venv/Scripts/python.exe -B src/vis.py r03 -> voice/r03.vis.json [[t0,t1,mouth]] for the whole reel, from the word times already in voice/r03.json"""
import sys,json,re;from pathlib import Path
P=Path(__file__).resolve().parents[1];sys.path.insert(0,str(P.parents[1]/'mascot'/'rig'));import lipsync as LS
from kokoro_onnx.tokenizer import Tokenizer
tok=Tokenizer();phon=lambda w:tok.phonemize(re.sub(r"[^A-Za-z']",'',w) or w,'en-us');SAY={'$1,000':['thousand','dollar'],'$100':['hundred','dollar']}
for r in sys.argv[1:]:
    J=json.loads((P/'voice'/f'{r}.json').read_text());V=[]
    for l in J['lines']:
        W=[]
        for w,a,b in l['words']:
            s=SAY.get(w,[w]);W+=[[x,a-l['t0']+(b-a)*i/len(s),a-l['t0']+(b-a)*(i+1)/len(s)] for i,x in enumerate(s)]
        V+=[[round(a+l['t0'],3),round(b+l['t0'],3),m] for a,b,m in LS.visemes_for(W,phon,l['t1']-l['t0'])]
    (P/'voice'/f'{r}.vis.json').write_text(json.dumps(V));print(r,len(V),sorted({v[2] for v in V}))
