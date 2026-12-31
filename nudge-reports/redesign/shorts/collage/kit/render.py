"""python kit/render.py <reel> [workers=3] : preview -> reels/<n>/<n>.mp4 (1080x1920, 30 fps, its own mix)"""
import sys,base64,time,subprocess,shutil,web;from pathlib import Path;from multiprocessing import Process;from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];BUSY='&busy' if '--busy' in sys.argv else ''
def page(p,n,port):
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':540,'height':960});g.on('pageerror',lambda e:print('ERR',e,flush=True))
    g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/shorts/collage/preview.html?r={n}&bare'+BUSY);g.wait_for_function('window.__ready',timeout=110000);return b,g
def work(n,i,k,F):
    port=web.start()
    with sync_playwright() as p:
        b,g=page(p,n,port);N=int(g.evaluate('Math.floor(TOTAL*30)'));a,e=N*i//k,N*(i+1)//k
        for s in range(a,e,10):
            for j,d in enumerate(g.evaluate("async([a,b])=>{const c=document.getElementById('c'),o=[];for(let i=a;i<b;i++){await window.__prep?.(i/30);__draw(i/30);o.push(c.toDataURL('image/jpeg',.94))}return o}",[s,min(e,s+10)])):(F/f'{s+j:05d}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
        b.close()
if __name__=='__main__':
    n=sys.argv[1];k=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 3;t=time.time();F=ROOT/'_frames'/n;shutil.rmtree(F,ignore_errors=True);F.mkdir(parents=True)
    ps=[Process(target=work,args=(n,i,k,F)) for i in range(k)];[p.start() for p in ps];[p.join() for p in ps];c=len(list(F.glob('*.jpg')));print(n,c,'frames',round(time.time()-t),'s',[p.exitcode for p in ps],flush=True)
    if any(p.exitcode for p in ps):sys.exit(1)
    wav=ROOT/'reels'/n/'mix.wav'
    if not wav.exists():wav=ROOT.parent/'format'/n/'assets/mix.wav'  # a mix in reels/<n> wins (short3 = its v2 mix)
    o=ROOT/'reels'/n/(f'{n}.mp4' if BUSY else f'{n}-calm.mp4');subprocess.run(['ffmpeg','-y','-v','error','-framerate','30','-i',str(F/'%05d.jpg'),'-i',str(wav),'-c:v','libx264','-preset','fast','-crf','19','-maxrate','6500k','-bufsize','13M','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-t',str(c/30),'-movflags','+faststart',str(o)],check=True);shutil.rmtree(F);print(o,round(o.stat().st_size/1e6,1),'MB',round(time.time()-t),'s')
