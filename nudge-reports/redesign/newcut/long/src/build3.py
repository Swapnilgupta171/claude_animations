"""v3: inline everything into one double-clickable file: ../preview-2min-v3.html   (python -B src/build3.py)"""
import base64, json, sys
from pathlib import Path
sys.dont_write_bytecode = True
P = Path(__file__).resolve().parent.parent; S = Path(__file__).parent
sys.path.insert(0, str(S)); from lines import L
b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
MIME = {'.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg'}
js = (S/'cut3.js').read_text(encoding='utf-8')
assets = {}
for f in (P/'assets'/'img').glob('*.jpg'):
    if f"'{f.stem}'" in js: assets[f.stem] = f
gm = json.loads((P/'assets'/'ghost'/'ghost.json').read_text())
used = {k for k in gm if f"'{k}'" in js}
for f in (P/'assets'/'ghost').glob('*.webp'):
    if f.stem.rsplit('_', 1)[0] in used: assets['g_' + f.stem] = f
for k in ('a1', 'a2', 'b1'): assets['v_' + k] = P/'assets'/'vid'/f'{k}.mp4'
mix = P/'assets'/'mix3.mp3'; assets['mix'] = mix if mix.exists() else P/'assets'/'mix.mp3'
A = {k: f'data:{MIME[v.suffix]};base64,{b64(v)}' for k, v in assets.items()}
fix = [('G T A six', 'GTA 6'), ('I Show Speed', 'IShowSpeed'), ('Mister Beast', 'MrBeast'), ('P S five', 'PS5'), (', IShowSpeed,', ' IShowSpeed')]
script = {}
for i, t, *_ in L:
    for a, b in fix: t = t.replace(a, b)
    script[i] = t
html = (S/'player.html').read_text(encoding='utf-8').replace('first 2 minutes (preview)', 'first 2 minutes (preview v3)')
js = js.replace('/*SCRIPTTEXT*/', json.dumps(script))
html = html.replace('/*FONT_ARCHIVO*/', b64(r'D:\cluade-animations\nudge-reports\redesign\assets\fonts\Archivo.ttf'))
html = html.replace('/*ASSETS*/', json.dumps(A)).replace('/*TIMELINE*/', (P/'assets'/'timeline3.json').read_text())
html = html.replace('/*GHOSTMETA*/', json.dumps({k: gm[k] for k in used})).replace('/*CUTJS*/', js)
out = P/'preview-2min-v3.html'; out.write_text(html, encoding='utf-8')
print(out, round(out.stat().st_size / 1e6, 1), 'MB', 'mix:', assets['mix'].name, 'states:', sorted(used))
