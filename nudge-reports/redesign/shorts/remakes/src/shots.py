"""python src/shots.py r01 [t ...] -> out/r01.jpg   stills at the end of each scene (W, N env)"""
import sys,io,os;sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[2]/'collage/kit'));import web;from playwright.sync_api import sync_playwright;from PIL import Image,ImageDraw
W=int(os.environ.get('W','330'));port=web.start();A=sys.argv[1:];rs=[a for a in A if a[0]=='r'];ts0=[a for a in A if a[0]!='r']
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    for d in rs:
        bad=[]
        g=b.new_page(viewport={'width':540,'height':960});g.on('pageerror',lambda e:(print('ERR',d,e,flush=True),bad.append(1)));g.on('console',lambda m:print(d,m.type,m.text[:300]) if m.type=='error' and '404' not in m.text else None)
        g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/shorts/remakes/{'talk' if d[-1]=='t' else 'preview'}.html?r={d}&bare&voice')
        ok=0
        for _ in range(120):
            if bad:break
            if g.evaluate('!!window.__ready'):ok=1;break
            g.wait_for_timeout(300)
        if not ok:print(d,'NOT READY');g.close();continue
        open(f'out/{d}.cues.json','w').write(__import__('json').dumps(g.evaluate('({total:TOTAL,turns:REEL.turns,cues:CUES})')))
        ts=ts0 or [f'{a+(e-a)*.88:.2f}' for a,e in g.evaluate('STN')];ims=[]
        for t in ts:
            g.evaluate(f'__seek({t})');g.wait_for_timeout(40);i=Image.open(io.BytesIO(g.screenshot())).convert('RGB');i.thumbnail((W,W*2));ImageDraw.Draw(i).text((6,4),str(t),fill='magenta',font_size=18);ims.append(i)
        n=min(len(ims),int(os.environ.get('N','6')));w,h=ims[0].size;S=Image.new('RGB',((w+4)*n,(h+4)*-(-len(ims)//n)))
        for k,i in enumerate(ims):S.paste(i,(k%n*(w+4),k//n*(h+4)))
        S.save(f'out/{d}{"t" if ts0 else ""}.jpg',quality=86);print(d,len(ims),flush=True);g.close()
    b.close()
