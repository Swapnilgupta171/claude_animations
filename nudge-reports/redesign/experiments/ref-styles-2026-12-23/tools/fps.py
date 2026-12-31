import sys; from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio'])
    for d in sys.argv[1:]:
        g=b.new_page(viewport={'width':583,'height':962}); g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:print(m.text) if m.type=='error' else None)
        g.goto(f'http://127.0.0.1:8800/nudge-reports/redesign/experiments/ref-styles-2026-12-23/{d}/preview.html'); g.wait_for_function('window.__ready',timeout=20000); g.wait_for_timeout(500); g.click('#pp')
        print(d,g.evaluate('''async()=>{const f=[],h=[];let l=performance.now(),dr=0;await new Promise(r=>{const s=n=>{f.push(n-l);if(n-l>45)h.push(+audio.currentTime.toFixed(1));l=n;dr=Math.max(dr,Math.abs(+document.getElementById('seek').value-audio.currentTime));audio.ended?r():requestAnimationFrame(s)};requestAnimationFrame(s);setTimeout(r,38000)});const o=[...f].sort((a,b)=>a-b);return {fps:Math.round(1000*f.length/f.reduce((a,b)=>a+b,0)),p95:Math.round(o[Math.floor(o.length*.95)]),hitchesAt:h.slice(0,12),maxAudioDrift:+dr.toFixed(3),ended:audio.ended}}''')); g.close()
    b.close()
