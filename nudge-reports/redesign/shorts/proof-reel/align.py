"""align.py REEL -> voice.wav, voice.json, lip sync. Line cuts are the middle of each pause in the owner's take."""
import os,sys,re,json,subprocess,shutil
from pathlib import Path
sys.dont_write_bytecode=True
B=Path(__file__).resolve().parent;name=sys.argv[1];F=B/name;(F/'tmp').mkdir(parents=True,exist_ok=True);os.environ.update(TMP=str(F/'tmp'),TEMP=str(F/'tmp'))
import numpy as np
from scipy.io import wavfile
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio,pad_or_trim
from faster_whisper.tokenizer import Tokenizer
V='D:/downloads/ElevenLabs_2026-12-27T%s_mascot1_gen_s50_sim75_v4.mp3'
R=dict(sentence=(V%'03_20_38',[3.63,5.98,8.44,11.18,15.61,18.67,21.04,25.93,26.77],[
"Over two hundred thousand people fell for one sentence.","It opened a video on our other page.","There's a rare kind of person.","You just checked if that's you, didn't you?","In the nineteen forties, a professor gave thirty-nine students their personality results.","They rated them four point three out of five for accuracy.","Every student got the same page.","So when a video feels like it's reading you, ask, could this fit almost anyone?","Follow!","There's more you're falling for."]),
sameday=(V%'03_22_49',[1.09,2.47,5.09,8.13,10.80,13.07,15.28,17.73,20.07,20.87,22.71,25.36,26.85,28.46,30.67,33.28,34.02],[
"Same page.","Same day.","One video got four thousand views.","The other got two hundred and fifty-four thousand.","The small one opened on a theory about November.","The big one opened on a person.","There's a rare kind of person.","The theory got sent twenty-eight times.","The person, over four thousand.","Our guess?","A theory is something you read.","A person is something you check yourself against.","One pair isn't proof.","We're nosy enough to keep testing.","So before you hit send, ask.","Am I sharing an idea, or a picture of me?","Follow.","See what else you're falling for."]))
src,mid,L=R[name];assert len(L)==len(mid)+1
wm=WhisperModel('base.en',device='cpu',compute_type='int8',download_root='D:/cluade-animations/models',local_files_only=True)
subprocess.check_call(['ffmpeg','-v','error','-y','-i',src,'-ac','1','-ar','48000','-c:a','pcm_s16le',str(F/'voice.wav')]);sr,x=wavfile.read(F/'voice.wav');x=x/32768
cut=[0]+mid+[len(x)/sr];tk=Tokenizer(wm.hf_tokenizer,wm.model.is_multilingual,task='transcribe',language='en');out=[]
for i,t in enumerate(L):
    z=x[int(cut[i]*sr):int(cut[i+1]*sr)];q=np.where(abs(z)>.012)[0];o=max(0,q[0]-480);z=z[o:q[-1]+1400];t0=cut[i]+o/sr;p=F/'tmp'/f'{i}.wav';wavfile.write(p,sr,(z*32000).astype('int16'))
    a=decode_audio(str(p),sampling_rate=16000);f=wm.feature_extractor(a);n=f.shape[-1]-1;r=wm.find_alignment(tk,[tk.encode(' '+t)],wm.encode(pad_or_trim(f[:,:n])),n)[0];g=[]
    for w in r:
        if w['word'].startswith(' ') or not g:g.append([])
        g[-1].append(w)
    ws=[]
    for G in g:
        v=[w for w in G if re.search('[A-Za-z]',w['word'])]
        if v:ws.append([''.join(w['word'] for w in G).strip(),round(t0+float(v[0]['start']),3),round(t0+float(v[-1]['end']),3)])
    ws[0][1]=round(t0+.01,3);out.append(dict(text=t,t0=round(t0,3),t1=round(t0+len(z)/sr,3),words=ws));print(i,round(t0,2),round(t0+len(z)/sr,2),'|',' '.join(f'{k}:{w[0]} {w[1]:.2f}' for k,w in enumerate(ws)))
shutil.copy2(src,F/'voice-owner.mp3');json.dump(dict(dur=len(x)/sr,lines=out),open(F/'voice.json','w'),indent=1);(F/'tmp/voice.js').write_text('const VOICE='+(F/'voice.json').read_text())
json.dump([dict(id=str(i),text=l['text'],wav=str(F/'tmp'/f'{i}.wav')) for i,l in enumerate(out)],open(F/'tmp/lines.json','w'))
subprocess.run([sys.executable,'-B','D:/cluade-animations/nudge-reports/redesign/mascot/rig/lipsync.py',str(F/'tmp/lines.json'),str(F/'tmp/lip')],stdout=open(F/'tmp/l.log','w'),stderr=subprocess.STDOUT);print('lip lines',len(json.load(open(F/'tmp/lip/visemes.json'))))
