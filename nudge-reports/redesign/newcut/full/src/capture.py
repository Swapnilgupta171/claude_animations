"""Open the preview in headless Chrome over the local server, export the cue list, optionally save frames.
D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/capture.py [OUTDIR t1 t2 ... | OUTDIR every:2 | OUTDIR scenes]
Always writes ../tmp/cues.json (whips, flashes, punches, sfx, music, chapters, scenes) for mix.py and prints console errors.
Needs the preview server: python D:/cluade-animations/studio/editkit/preview/serve.py (port 8800)."""
import json, os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
F = Path(__file__).resolve().parent.parent
URL = os.environ.get('URL', 'http://127.0.0.1:8800/nudge-reports/redesign/newcut/full/preview-full.html')
args = sys.argv[1:]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 1920, 'height': 1200})
    errs = []
    pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.on('response', lambda r: errs.append(f'HTTP {r.status} {r.url}') if r.status >= 400 else None)
    pg.goto(URL); pg.wait_for_function('window.__ready === true', timeout=180000)
    cues = pg.evaluate('window.__cues()'); total = cues['TOTAL']
    (F / 'tmp' / 'cues.json').write_text(json.dumps(cues))
    print('total', total, 'scenes', len(cues['scenes']), 'sfx', len(cues['sfx']), 'music', len(cues['music']))
    if args:
        out = Path(args[0]); out.mkdir(parents=True, exist_ok=True)
        if len(args) == 1 or args[1] == 'scenes':     # one frame in the middle of every scene
            ts = [round((a + min(b_, total)) / 2, 2) for a, b_, _ in cues['scenes']]
        elif args[1].startswith('every'):
            st = float(args[1].split(':')[1]); ts = [round(i * st, 2) for i in range(int(total / st) + 1)]
        else:
            ts = [float(x) for x in args[1:]]
        stage = pg.locator('#frame')
        for t in ts:
            pg.evaluate(f'window.__seek({t})'); time.sleep(.12)
            stage.screenshot(path=str(out / f't{t:07.2f}.jpg'), type='jpeg', quality=80)
        print('frames', len(ts), '->', out)
    for e in errs[:40]: print(e)
    b.close()
