"""stills: python kit/shots.py <reel> <out.jpg> [t t ...]   no times = 3/4 through every shot. env W width, N per row"""
import sys,io,os,web;from playwright.sync_api import sync_playwright;from PIL import Image,ImageDraw
d,out,*ts=sys.argv[1:];W=int(os.environ.get('W','300'));ims=[];port=web.start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':540,'height':960});g.on('console',lambda m:print(m.type,m.text) if m.type in('error','warning') and 'readback' not in m.text else None);g.on('pageerror',lambda e:print('ERR',e))
    g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/shorts/collage/preview.html?r={d}&bare')
    try:g.wait_for_function('window.__ready',timeout=70000)
    except Exception:sys.exit('not ready')
    if not ts:ts=[f'{a+(e-a)*.82:.2f}' for a,e in g.evaluate('STN')]
    for t in ts:
        g.evaluate(f'(async()=>{{await window.__prep?.({t});__seek({t})}})()');g.wait_for_timeout(50);i=Image.open(io.BytesIO(g.screenshot())).convert('RGB');i.thumbnail((W,W*2));ImageDraw.Draw(i).text((6,4),str(t),fill='magenta',font_size=20);ims.append(i)
    b.close()
n=min(len(ims),int(os.environ.get('N','7')));w,h=ims[0].size;S=Image.new('RGB',((w+4)*n,(h+4)*-(-len(ims)//n)))
for k,i in enumerate(ims):S.paste(i,(k%n*(w+4),k//n*(h+4)))
S.save(out,quality=86)
