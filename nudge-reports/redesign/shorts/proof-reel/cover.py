"""cover.py REEL T CY ZOOM OUT : one 1080x1920 cover still from the wall, without the small credit line"""
import sys,base64;from pathlib import Path
from playwright.sync_api import sync_playwright
r,t,cy,k,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge');g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('http://127.0.0.1:8899/nudge-reports/redesign/shorts/proof-reel/%s/stage.html?q=1'%r);g.wait_for_function('window.ready||window.fail',timeout=60000)
    d=g.evaluate("async([t,cy,k])=>{await loadN(Math.round(t*FPS));CR=[];KB=[[0,810,cy,k,0],[DUR,810,cy,k,0]];render(cv.getContext('2d'),t);return cv.toDataURL('image/jpeg',.95)}",[t,cy,k])
    Path(out).write_bytes(base64.b64decode(d.split(',')[1]));print(out,er);b.close()
