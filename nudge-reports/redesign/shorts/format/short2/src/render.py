"""papercraft-lab/.venv python src/render.py all | range a b | <seconds...>   -> frames/NNNN.jpg (all, range) or tmp/s_NNNN.jpg (stills)"""
import base64, json, os, sys, time
from pathlib import Path
from multiprocessing import Process
P = Path(__file__).resolve().parent.parent; os.environ['TMP'] = os.environ['TEMP'] = str(P/'tmp')
from playwright.sync_api import sync_playwright
def work(fr, folder):
    meta, tl, L = json.loads((P/'assets/ghosts.json').read_text()), json.loads((P/'timeline.json').read_text()), json.loads((P/'assets/shots.json').read_text(encoding='utf8'))['shots']; spr = json.loads((P/'assets/sprites.json').read_text())
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--allow-file-access-from-files']); pg = b.new_page(); pg.on('pageerror', lambda e: print('ERR', e))
        pg.goto((P/'src/page.html').as_uri()); pg.evaluate('([m,t,l,s])=>load(m,t,l,s)', [meta, tl, L, spr])
        for n in fr: (P/f'{folder}{n:04d}.jpg').write_bytes(base64.b64decode(pg.evaluate('n=>frame(n)', n).split(',')[1]))
        b.close()
if __name__ == '__main__':
    t = time.time(); a = sys.argv[1:]; (P/'frames').mkdir(exist_ok=True); end = round(json.loads((P/'timeline.json').read_text())['end']*30)
    if a[0] == 'all': fr, out = list(range(end)), 'frames/'
    elif a[0] == 'range': fr, out = list(range(int(a[1]), int(a[2]))), 'frames/'
    else: fr, out = [round(float(x)*30) for x in a], 'tmp/s_'
    k = min(4, len(fr)); ps = [Process(target=work, args=(fr[i::k], out)) for i in range(k)]
    [p.start() for p in ps]; [p.join() for p in ps]; print(len(fr), 'frames', round(time.time()-t, 1), 's', [p.exitcode for p in ps])
