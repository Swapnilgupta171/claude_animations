"""All reels in the owner's cloned Nudge voice, model loaded once, skips lines already recorded. From studio/voiceclone:
chatterbox/.venv/Scripts/python.exe -I <this file> refs/nudge_ref.wav REMAKES_DIR threads r01 r02 ...  -> voice/nudge_<r>/<id>.wav (same settings as chatterbox/say.py)"""
import os,sys,json,time
os.environ.setdefault('HF_HOME','D:/cluade-animations/.cache/hf');os.environ.setdefault('HF_HUB_DISABLE_SYMLINKS','1');os.environ.setdefault('PYTHONUTF8','1')
import torch,torchaudio as ta
from chatterbox.tts import ChatterboxTTS
ref,P,th,*rs=sys.argv[1:];torch.set_num_threads(int(th));m=ChatterboxTTS.from_pretrained(device='cpu');m.prepare_conditionals(ref,exaggeration=.5)
for r in rs:
    d=f'{P}/voice/nudge_{r}'
    for l in json.load(open(d+'/lines.json',encoding='utf-8'))['lines']:
        f=f"{d}/{l['id']}.wav"
        if os.path.exists(f):continue
        t=time.time();torch.manual_seed(7);w=m.generate(l['text'],exaggeration=.5,cfg_weight=.5);ta.save(f+'.tmp.wav',w,m.sr);os.replace(f+'.tmp.wav',f);print(r,l['id'],round(w.shape[-1]/m.sr,2),'s in',round(time.time()-t),flush=True)
    print('DONE',r,flush=True)
