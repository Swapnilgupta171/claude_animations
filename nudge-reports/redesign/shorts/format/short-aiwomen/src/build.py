"""Write ../preview.html: the player shell + timeline + mascot metadata. Scenes load from src/*.js by relative URL.
Served by the preview server rooted at D:/cluade-animations (port 8800). python -B src/build.py"""
import json, sys, time
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent; S = F / 'src'
TL = (F / 'assets' / 'timeline.json').read_text()
GM = (F / 'assets' / 'ghost' / 'ghost.json').read_text()
ver = int(time.time())
tags = '\n'.join(f'<script src="src/{j}.js?v={ver}"></script>' for j in ['draw', 'engine', 'shots', 'player'])
html = (S / 'shell.html').read_text(encoding='utf-8')
has = 'true' if (F / 'assets' / 'img' / 'page_muse.jpg').exists() else 'false'
html = html.replace('/*DATA*/', f'window.TIMELINE={TL};window.GHOSTMETA={GM};window.HAS_PAGE={has};').replace('<!--SCRIPTS-->', tags)
(F / 'preview.html').write_text(html, encoding='utf-8'); print('preview.html', len(html), 'bytes')
