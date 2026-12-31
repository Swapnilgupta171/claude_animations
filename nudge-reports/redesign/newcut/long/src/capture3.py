"""Open the HTML preview in headless Chrome, seek to given times, save frames of the stage.
D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/capture.py OUTDIR t1 t2 ...   (or 'every:2')"""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
P = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
args = sys.argv[2:]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1200})
    errs = []; pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.goto((P/(__import__('os').environ.get('HTML','preview-2min-v3.html'))).as_uri()); pg.wait_for_function('window.__ready === true', timeout=120000)
    total = pg.evaluate('TOTAL')
    ts = [float(x) for x in args] if not args[0].startswith('every') else [round(i * float(args[0].split(':')[1]), 2) for i in range(int(total / float(args[0].split(':')[1])) + 1)]
    stage = pg.locator('#frame')
    for t in ts:
        pg.evaluate(f'window.__seek({t})'); time.sleep(.15)
        stage.screenshot(path=str(out / f't{t:07.2f}.jpg'), type='jpeg', quality=82)
    print('total', total, 'frames', len(ts)); import json; (P/'tmp'/'cues3.json').write_text(json.dumps(pg.evaluate('window.__cues()')))
    for e in errs[:30]: print(e)
    b.close()
