"""stills: python tools/shots.py <folder> <out.jpg> t t t ...   (checks a preview; renders no video)"""
import sys,io; from playwright.sync_api import sync_playwright; from PIL import Image,ImageDraw
d,out,*ts=sys.argv[1:]; W=int(__import__('os').environ.get('W','360')); ims=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':540,'height':960}); g.on('console',lambda m:print(m.type,m.text) if m.type in('error','warning') else None); g.on('pageerror',lambda e:print('ERR',e))
    g.goto(f'http://127.0.0.1:8800/nudge-reports/redesign/experiments/ref-styles-2026-12-23/{d}/preview.html?bare'); g.wait_for_function('window.__ready',timeout=20000)
    for t in ts:
        g.evaluate(f'__seek({t})'); g.wait_for_timeout(60); i=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); i.thumbnail((W,W*2)); ImageDraw.Draw(i).text((6,4),t,fill='yellow',font_size=20); ims.append(i)
    b.close()
n=min(len(ims),int(__import__('os').environ.get('N','6'))); w,h=ims[0].size; S=Image.new('RGB',((w+4)*n,(h+4)*-(-len(ims)//n)))
for k,i in enumerate(ims): S.paste(i,(k%n*(w+4),k//n*(h+4)))
S.save(out,quality=88)
