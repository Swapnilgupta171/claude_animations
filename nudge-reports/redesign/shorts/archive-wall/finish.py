"""finish.py REEL : captured frames + mix -> draft 720p preview video, all-frame check, PREVIEW.html"""
import sys,subprocess,base64,numpy as np
from pathlib import Path
R=sys.argv[1];F=Path(__file__).resolve().parent/R;sys.dont_write_bytecode=True;sys.path.insert(0,str(F));from acting import DUR
T={'clock':'The countdown timer','iliad':'Amazon called it Iliad','reviews':'Five-star reviews'}[R];N=int(DUR*30)
fs=sorted((F/'tmp/f').glob('*.jpg'));assert len(fs)==N,(len(fs),N)
(F/'tmp/draft.mp4').exists() and '-r' not in sys.argv or subprocess.check_call(['ffmpeg','-v','error','-y','-framerate','30','-i',str(F/'tmp/f/%04d.jpg'),'-i',str(F/'tmp/mix.wav'),'-c:v','libx264','-crf','28','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-t',str(DUR),str(F/'tmp/draft.mp4')])
G=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(F/'tmp/draft.mp4'),'-an','-vf','scale=90:160:flags=area','-pix_fmt','gray','-f','rawvideo','-']),np.uint8).reshape(-1,160,90).astype(float);assert len(G)==N,len(G);d=np.array([abs(a-b).mean() for a,b in zip(G,G[1:])])
sp=[(round((i+1)/30,2),round(d[i],1)) for i in range(2,len(d)-2) if d[i]>9 and d[i]>2.6*max(np.delete(d[i-2:i+3],2))]
print(R,N,'frames; one-frame jumps:',sp,'| flat frames:',[round(i/30,2) for i,g in enumerate(G) if g.std()<12],'| biggest',round(d.max(),1),'at',round(d.argmax()/30,2))
v=base64.b64encode((F/'tmp/draft.mp4').read_bytes()).decode()
(F/'PREVIEW.html').write_text(f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{T} (preview)</title>
<style>body{{margin:0;min-height:100vh;background:#E9E2D3;color:#050505;font:600 15px system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;box-sizing:border-box}}video{{height:min(84vh,calc((100vw - 28px)*16/9));aspect-ratio:9/16;background:#141210;border:4px solid #050505;border-radius:12px}}p{{margin:0;text-align:center}}</style>
<video id="v" controls playsinline preload="auto" src="data:video/mp4;base64,{v}"></video><p>{T}. Preview at 720p with your voice, placeholder music.</p></html>''',encoding='utf8')
