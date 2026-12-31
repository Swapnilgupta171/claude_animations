"""shoot.py REEL sheet NAME COLS t t t ...   |   shoot.py REEL frames PART PARTS   (needs the local file server on 8899)"""
import sys,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
NM=sys.argv.pop(1);F=Path(__file__).resolve().parent/NM;m=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge');g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));0
    for k in range(6):
        er.clear();g.goto('http://127.0.0.1:8899/nudge-reports/redesign/shorts/archive-wall/%s/stage.html?q=%s'%(NM,.5 if m=='sheet' else 1 if m=='final' else 2/3))
        if g.evaluate("typeof boot=='function'"):break
        g.wait_for_timeout(700)
    g.wait_for_function('window.ready||window.fail',timeout=40000)
    f=g.evaluate('window.fail');
    if f or er:print('ERR',f,er);sys.exit(1)
    shot=lambda t:base64.b64decode(g.evaluate("async t=>{await loadN(Math.min(Math.floor(DUR*FPS)-1,Math.round(t*FPS)));render(cv.getContext('2d'),t);return cv.toDataURL('image/jpeg',.95)}",t).split(',')[1])
    if m=='sheet':
        n,cols,ts=sys.argv[2],int(sys.argv[3]),[float(x) for x in sys.argv[4:]];ims=[]
        for t in ts:
            im=Image.open(io.BytesIO(shot(t))).resize((360,640),Image.LANCZOS);d=ImageDraw.Draw(im);d.rectangle((0,0,70,24),fill='black');d.text((4,2),f'{t:.2f}',fill='yellow',font_size=20);ims.append(im)
        W=Image.new('RGB',(360*cols,640*-(-len(ims)//cols)))
        for i,q in enumerate(ims):W.paste(q,(i%cols*360,i//cols*640))
        W.save(F/f'tmp/{n}.jpg',quality=90);print(n,len(ims),er)
    else:
        k,n=int(sys.argv[2]),int(sys.argv[3]);N=g.evaluate('Math.floor(DUR*FPS)');D=F/('tmp/full' if m=='final' else 'tmp/f');D.mkdir(exist_ok=True)
        for i in range(k*N//n,(k+1)*N//n):
            o=D/f'{i:04d}.jpg'
            if m=='final' and o.exists() and o.stat().st_size>9e3:continue
            o.write_bytes(shot(i/30))
        print(k,'done',er)
    b.close()
