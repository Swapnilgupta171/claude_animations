"""python src/render.py r01 [workers=2] : draft preview -> out/<r>.mp4 (1080x1920, 30 fps). Frames live in tmp/f_<r> and go away after."""
import sys,base64,time,subprocess,shutil;from pathlib import Path;from multiprocessing import Process;P=Path(__file__).resolve().parents[1];sys.path.insert(0,str(P.parent/'collage/kit'));import web;from playwright.sync_api import sync_playwright
def work(n,i,k,F):
    port=web.start()
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':540,'height':960});g.on('pageerror',lambda e:print('ERR',e,flush=True))
        g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/shorts/remakes/{'talk' if n[-1]=='t' else 'preview'}.html?r={n}&bare&voice');g.wait_for_function('window.__ready',timeout=110000,polling=300);N=int(g.evaluate('Math.floor(TOTAL*30)'));a,e=N*i//k,N*(i+1)//k
        for s in range(a,e,10):
            for j,d in enumerate(g.evaluate("async([a,b])=>{const c=document.getElementById('c'),o=[];for(let i=a;i<b;i++){await window.__prep?.(i/30);__draw(i/30);o.push(c.toDataURL('image/jpeg',.92))}return o}",[s,min(e,s+10)])):(F/f'{s+j:05d}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
        b.close()
if __name__=='__main__':
    n=sys.argv[1];k=int(sys.argv[2]) if len(sys.argv)>2 else 2;t=time.time();F=P/'tmp'/f'f_{n}';shutil.rmtree(F,ignore_errors=True);F.mkdir(parents=True)
    ps=[Process(target=work,args=(n,i,k,F)) for i in range(k)];[p.start() for p in ps];[p.join() for p in ps];c=len(list(F.glob('*.jpg')))
    if any(p.exitcode for p in ps):print(n,'FAILED',[p.exitcode for p in ps]);sys.exit(1)
    o=P/'out'/f'{n}.mp4';subprocess.run(['ffmpeg','-y','-v','error','-framerate','30','-i',str(F/'%05d.jpg'),'-i',str(P/'voice'/f'{n}.mix.wav'),'-c:v','libx264','-preset','veryfast','-crf','20','-maxrate','6000k','-bufsize','12M','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-t',str(c/30),'-movflags','+faststart',str(o)],check=True);shutil.rmtree(F);print(n,c,'frames',round(o.stat().st_size/1e6,1),'MB',round(time.time()-t),'s',flush=True)
