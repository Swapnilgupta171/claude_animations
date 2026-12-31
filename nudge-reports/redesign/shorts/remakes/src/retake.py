"""Several takes of a few lines in the cloned voice, model loaded once. From studio/voiceclone:
chatterbox/.venv/Scripts/python.exe -I <this file> refs/nudge_ref.wav LINES.json OUT_DIR ids seeds threads [cfg] -> OUT_DIR/<id>_<seed>.wav (same settings as chatterbox/say.py)"""
import os,sys,json,time
os.environ.setdefault('HF_HOME','D:/cluade-animations/.cache/hf');os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS','1');os.environ.setdefault('PYTHONUTF8','1')
import torch,torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ref,lines,out,ids,seeds,th=sys.argv[1:7];cfg=float(sys.argv[7]) if len(sys.argv)>7 else .5;os.makedirs(out,exist_ok=True);torch.set_num_threads(int(th));m=ChatterboxTTS.from_pretrained(device='cpu');m.prepare_conditionals(ref,exaggeration=.5)
T={l['id']:l['text'] for l in json.load(open(lines,encoding='utf-8'))['lines']}
for s in seeds.split(','):
    for i in ids.split(','):
        t=time.time();torch.manual_seed(int(s));w=m.generate(T[i],exaggeration=.5,cfg_weight=cfg);ta.save(f'{out}/{i}_{s}.wav',w,m.sr);print(i,s,round(w.shape[-1]/m.sr,2),'s in',round(time.time()-t),flush=True)
