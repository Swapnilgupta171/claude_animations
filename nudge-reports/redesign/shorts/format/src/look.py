"""Render the look frames. D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe src/look.py [numbers...]"""
import base64, json, os, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
os.environ['TMP'] = os.environ['TEMP'] = str(HERE / 'tmp')
from playwright.sync_api import sync_playwright
meta = json.loads((HERE / 'assets/ghost/ghosts.json').read_text())
pick = [int(a) for a in sys.argv[1:]]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print('LOG', m.text))
    pg.goto((HERE / 'src/page.html').as_uri()); names = pg.evaluate('m=>load(m)', meta)
    for i, n in enumerate(names):
        if pick and i + 1 not in pick: continue
        t = time.time(); d = pg.evaluate('i=>look(i)', i); (HERE / 'look' / f'{n}.png').write_bytes(base64.b64decode(d.split(',')[1])); print(n, round(time.time() - t, 2))
    b.close()
