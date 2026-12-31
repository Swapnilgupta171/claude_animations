"""Style C sample -> style-c-sample.mp4 (owner asked for it on Telegram, 2026-12-23). Page unchanged; workers=2 so the reel queue keeps running."""
import sys,base64,time,subprocess,shutil;from pathlib import Path;from multiprocessing import Process
sys.path.insert(0,r'D:\cluade-animations\nudge-reports\redesign\shorts\collage\kit');import web
from playwright.sync_api import sync_playwright
H=Path(__file__).resolve().parent;F=H/'_frames';N=1054
def work(i,k):
    port=web.start()
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':540,'height':960});g.on('pageerror',lambda e:print('ERR',e,flush=True))
        g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/experiments/ref-styles-2026-12-23/style-c-comic-collage/preview.html?bare');g.wait_for_function('window.__ready',timeout=110000)
        a,e=N*i//k,N*(i+1)//k
        for s in range(a,e,10):
            for j,d in enumerate(g.evaluate("([a,b])=>{const c=document.getElementById('c'),o=[];for(let i=a;i<b;i++){__seek(i/30);o.push(c.toDataURL('image/jpeg',.94))}return o}",[s,min(e,s+10)])):(F/f'{s+j:05d}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
        b.close()
if __name__=='__main__':
    t=time.time();k=2;shutil.rmtree(F,ignore_errors=True);F.mkdir()
    ps=[Process(target=work,args=(i,k)) for i in range(k)];[p.start() for p in ps];[p.join() for p in ps];c=len(list(F.glob('*.jpg')));print(c,'frames',round(time.time()-t),'s',[p.exitcode for p in ps])
    if c!=N:sys.exit(1)
    o=H/'style-c-sample.mp4';subprocess.run(['ffmpeg','-y','-v','error','-framerate','30','-i',str(F/'%05d.jpg'),'-i',str(H/'audio/mix.mp3'),'-c:v','libx264','-preset','fast','-crf','19','-maxrate','6500k','-bufsize','13M','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-t',str(N/30),'-movflags','+faststart',str(o)],check=True);shutil.rmtree(F)
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(o),'-vf',f'fps=24/{N/30},scale=230:-2,tile=12x2','-frames:v','1',str(H/'sample_sheet.jpg')])
    print(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration,nb_frames','-of','csv=p=0',str(o)],capture_output=True,text=True).stdout,o.stat().st_size,round(time.time()-t),'s')
