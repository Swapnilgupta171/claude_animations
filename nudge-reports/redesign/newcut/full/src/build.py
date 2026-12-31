"""Write ../preview-full.html: the player shell + timeline + script text + sprite/quote metadata.
Scenes and engine load from src/*.js and assets/ by relative URL (serve D:/cluade-animations, see PROGRESS.md).
python -B src/build.py"""
import json, shutil, sys, time
from pathlib import Path
sys.dont_write_bytecode = True
F = Path(__file__).resolve().parent.parent; S = F / 'src'
(F / 'assets' / 'fonts').mkdir(parents=True, exist_ok=True)
font = F / 'assets' / 'fonts' / 'Archivo.ttf'
if not font.exists(): shutil.copy2(r'D:\cluade-animations\nudge-reports\redesign\assets\fonts\Archivo.ttf', font)
V = json.load(open(F / 'voice' / 'voice.json', encoding='utf-8'))
script = {v['id']: v['text'] for v in V}
TL = (F / 'assets' / 'timeline.json').read_text()
GM = (F / 'assets' / 'ghost' / 'ghost.json').read_text()
Q = (F / 'assets' / 'img' / 'quotes.json').read_text()
JS = ['engine', 'seg0', 'seg2', 'seg3', 'seg4', 'seg5', 'seg6', 'seg7', 'player']
ver = int(time.time())
tags = '\n'.join(f'<script src="src/{j}.js?v={ver}"></script>' for j in JS if (S / f'{j}.js').exists())
html = (S / 'shell.html').read_text(encoding='utf-8')
html = html.replace('/*DATA*/', f'window.TIMELINE={TL};window.GHOSTMETA={GM};window.QUOTES={Q};const SCRIPT={json.dumps(script, ensure_ascii=False)};')
html = html.replace('<!--SCRIPTS-->', tags)
out = F / 'preview-full.html'; out.write_text(html, encoding='utf-8')
print(out, len(html), 'bytes;', 'scripts:', [j for j in JS if (S / f'{j}.js').exists()])
