"""python kit/sound.py short6 : saves the mix that Short's own preview builds (voice + SFX + bed, -15 LUFS) as reels/<n>/mix.wav"""
import sys,base64,web;from pathlib import Path;from playwright.sync_api import sync_playwright
n=sys.argv[1];port=web.start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page();g.goto(f'http://127.0.0.1:{port}/nudge-reports/redesign/shorts/format/{n}/preview.html');g.wait_for_function('window.__ready',timeout=90000)
    d=g.evaluate("""async()=>{const b=await(await fetch(__wav)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}""");o=Path(__file__).resolve().parents[1]/'reels'/n/'mix.wav';o.write_bytes(base64.b64decode(d.split(',')[1]));print(n,o.stat().st_size,g.evaluate('[TOTAL,MIX.after,MIX.peak]'));b.close()
