import json, sys
from pathlib import Path
H = Path(__file__).resolve().parent.parent
from playwright.sync_api import sync_playwright
L = json.loads((H/'shots.json').read_text(encoding='utf8'))['shots']; meta = json.loads((H/'assets/ghost/ghosts.json').read_text())
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--allow-file-access-from-files']); pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto((H/'src/page.html').as_uri()); pg.evaluate('([m,l])=>load(m,l)', [meta, L])
    # every shot, 12 moments: any exception, and scene draw time (pixel read forces the draw to finish)
    print(pg.evaluate("""()=>LIST.map(s=>{SH.cue=s.cues?{[s.id]:s.cues}:{};let e='',a=performance.now();for(let i=0;i<12;i++){try{ctx.setTransform(1,0,0,1,0,0);SH[s.id](s.d*i/11,s.d);ctx.getImageData(0,0,1,1);const m=ctx.getTransform();if(m.a!==1||m.e!==0||ctx.globalAlpha!==1)e+=' leak@'+i}catch(x){e+=x.message}}return s.id+' '+Math.round((performance.now()-a)/12)+'ms'+e})""")); print('errors', errs); b.close()
