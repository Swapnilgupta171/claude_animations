"""Storyboard stills. papercraft-lab/.venv/Scripts/python.exe src/shoot.py [shot numbers...]
   --strip N,N : contact strips of each shot at 5 moments -> tmp/strip.png (movement check)"""
import base64, io, json, os, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent.parent
os.environ['TMP'] = os.environ['TEMP'] = str(HERE / 'tmp')
from playwright.sync_api import sync_playwright
meta = json.loads((HERE / 'assets/ghost/ghosts.json').read_text()); L = json.loads((HERE / 'shots.json').read_text(encoding='utf8'))['shots']
strip = '--strip' in sys.argv; pick = [int(a) for a in sys.argv[1:] if a.isdigit()]
rows = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e)); pg.on('console', lambda m: print('LOG', m.text))
    pg.goto((HERE / 'src/page.html').as_uri()); pg.evaluate('([m,l])=>load(m,l)', [meta, L])
    for i, s in enumerate(L):
        if pick and i + 1 not in pick: continue
        for u in ([.02, .25, .5, .75, .97] if strip else [None]):
            try: d = base64.b64decode(pg.evaluate('([i,u])=>look(i,u===null?undefined:u)', [i, u]).split(',')[1])
            except Exception as e: print('FAIL', s['id'], str(e)[:400]); break
            if strip: rows.append(Image.open(io.BytesIO(d)).convert('RGB').resize((300, 533)))
            else: (HERE / s['file']).write_bytes(d); print(s['file'])
    b.close()
if strip:
    n = len(rows) // 5; per = 1 if n < 2 else 2; S = Image.new('RGB', (per * 1540, ((n + per - 1) // per) * 543), 'white')
    for j, im in enumerate(rows): S.paste(im, ((j // 5 % per) * 1540 + (j % 5) * 305, (j // 5 // per) * 543))
    S.save(HERE / 'tmp/strip.png')
