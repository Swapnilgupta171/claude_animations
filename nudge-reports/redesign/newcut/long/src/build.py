"""Inline everything into one double-clickable file: ../preview-2min.html   (python -B src/build.py)"""
import base64, json, sys, re
from pathlib import Path
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent; S = Path(__file__).parent
sys.path.insert(0, str(S)); from lines import L
b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg'}
assets = {}
for f in (P/'assets'/'img').glob('*.jpg'): assets[f.stem] = f
for f in (P/'assets'/'ghost').glob('*.webp'): assets['g_' + f.stem] = f
assets['v_a1'] = P/'assets'/'vid'/'a1.mp4'; assets['v_b1'] = P/'assets'/'vid'/'b1.mp4'; assets['mix'] = P/'assets'/'mix.mp3'
A = {k: f'data:{MIME[v.suffix]};base64,{b64(v)}' for k, v in assets.items()}
fix = [('G T A six', 'GTA 6'), ('I Show Speed', 'IShowSpeed'), ('Mister Beast', 'MrBeast'), ('P S five', 'PS5'), (', IShowSpeed,', ' IShowSpeed')]
script = {}
for i, t, *_ in L:
    for a, b in fix: t = t.replace(a, b)
    script[i] = t
html = (S/'player.html').read_text(encoding='utf-8')
js = (S/'cut.js').read_text(encoding='utf-8').replace('/*SCRIPTTEXT*/', json.dumps(script))
html = html.replace('/*FONT_ARCHIVO*/', b64(r'D:\cluade-animations\nudge-reports\redesign\assets\fonts\Archivo.ttf'))
html = html.replace('/*ASSETS*/', json.dumps(A)).replace('/*TIMELINE*/', (P/'assets'/'timeline.json').read_text())
html = html.replace('/*GHOSTMETA*/', (P/'assets'/'ghost'/'ghost.json').read_text()).replace('/*CUTJS*/', js)
out = P/'preview-2min.html'; out.write_text(html, encoding='utf-8')
print(out, round(out.stat().st_size / 1e6, 1), 'MB')
