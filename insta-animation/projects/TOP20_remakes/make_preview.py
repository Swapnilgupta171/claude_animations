import json, re, sys, html
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
from topics import TOPICS
from build import LOOKS, ORDER
R = {r['sc']: r for r in json.load(open(sys.argv[1], encoding='utf8'))}
PAL = {}
src = open('D:/cluade-animations/insta-animation/engine-lab/engine/core/paper.js', encoding='utf8').read()
for name in ['sage','slate','midnight','lavender','terracotta','peach','amber','rose']:
    m = re.search(name + r": \{(.*?)\n  \}", src, re.S); b = m.group(1)
    g = lambda k: re.search(k + r": '(#\w+)'", b).group(1)
    PAL[name] = dict(wall=g('wall'), deep=g('wallDeep'), leaf=re.findall(r"'(#\w+)'", re.search(r"leaf: \[(.*?)\]", b).group(1)), cream=g('cream'), text=g('text'))
e = html.escape
def hl(t): return re.sub(r'\*([^*]+)\*', r'<mark>\1</mark>', e(t))
frames = sorted((HERE / 'preview').glob('*.jpg'))
out = ['<!DOCTYPE html><html><head><meta charset="utf-8"><title>Felt Sense · TOP20 remakes preview</title><style>',
'body{margin:0;background:#f6f1ea;color:#2a221d;font:15px/1.5 "Segoe UI",sans-serif}main{max-width:980px;margin:0 auto;padding:24px}',
'h1{font:600 28px Georgia,serif;margin:0 0 4px}h2{font:600 21px Georgia,serif;margin:34px 0 10px;border-bottom:1px solid #e3d8ca;padding-bottom:6px}',
'table{border-collapse:collapse;width:100%;font-size:13.5px}td,th{border-bottom:1px solid #e9e0d4;padding:6px 8px;text-align:left;vertical-align:top}th{background:#efe6da}',
'mark{background:none;color:#b3263a;font-weight:700}.looks{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}.look{border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 1px 3px #0002}',
'.sw{height:120px;position:relative}.sw div{position:absolute;bottom:0;height:40%;width:25%}.look p{margin:6px 10px;font-size:13px}.topic{background:#fff;border-radius:10px;padding:14px 18px;margin:14px 0;box-shadow:0 1px 3px #0001}',
'.hooks{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}.hook{background:#f8f3ec;border-radius:8px;padding:8px 10px;font-size:14px}.tag{font-size:11px;font-weight:700;letter-spacing:.06em;color:#8a6b55}',
'ol{margin:6px 0 0;padding-left:22px}li{margin:2px 0}.rv{background:#fff3d6}.src{color:#7a7068;font-size:12.5px}img{max-width:100%;border-radius:8px}</style></head><body><main>',
'<h1>TOP20 remakes: preview before rendering</h1><p>20 topics from the 538 researched reels, remade as original Felt Sense reels in the old 2D Soft Paper Cut engine (no canvas, no series). Each topic has a <b>trial</b> version and a <b>main-feed</b> version with a different hook and a different look. Nothing is rendered or posted yet.</p>',
'<h2>The new script style: third person all the way</h2><ul><li>Every line talks <b>about her</b> (she / her / people like her). The narrator never says "you" or "your".</li><li>Line 0 names the person and the verdict people give her, in the first second ("The woman who never begs for attention isn\'t ignoring anyone. She\'s watching.").</li><li>The verdict flips early (it isn\'t X, it\'s Y), the middle gives small, real proof, the "because" line is the reveal (music drops, soft riser), and the ending is a calm line that sees her ("She isn\'t too proud. She\'s just done asking.").</li><li>The viewer recognises herself in "her" instead of being told. Red highlighted words = the caption key word.</li></ul>',
'<h2>The new visual set (same paper-cut family)</h2><p>Same felt-paper material, Wren-style characters, scenes and camera; five new colour families, each with its own warm ending colour, caption font and finish grade. Trial and main versions of a topic never share a look.</p><div class="looks">']
for k in ORDER:
    lk = LOOKS[k]; p = PAL[lk['palette']]; w = PAL[lk['warm']]
    bars = ''.join(f'<div style="left:{i*25}%;background:{c}"></div>' for i, c in enumerate(p['leaf']))
    out.append(f'<div class="look"><div class="sw" style="background:linear-gradient(90deg,{p["wall"]} 70%,{w["wall"]})">{bars}</div><p><b>{k.title()}</b><br>ends warm into {lk["warm"]}<br>font: {lk["font"]}<br>grade: {lk["finish"]}</p></div>')
out.append('</div>')
if frames:
    out.append('<h2>Sample frames (topic 01, draft quality)</h2>')
    for f in frames: out.append(f'<p class="src">{e(f.stem)}</p><img src="{f.name}">')
out.append('<h2>The 20 topics (ranked by how far each beat its creator\'s median)</h2><table><tr><th>#</th><th>Our reel</th><th>Source topic</th><th>Views</th><th>× median</th><th>Trial look</th><th>Main look</th></tr>')
for i, t in enumerate(TOPICS):
    r = R[t['src']]
    out.append(f'<tr><td>{i+1}</td><td><b>{e(t["title"])}</b></td><td>@{e(r["h"])}: {e(r["topic"])}</td><td>{r["views"]/1e6:.1f}M</td><td>{r["x"]:.0f}×</td><td>{ORDER[i%5]}</td><td>{ORDER[(i+2)%5]}</td></tr>')
out.append('</table><p class="src">Skipped although high: French/stunt clips, text-only, trivia ("man flu", "fast walkers", "sleeping late"), and topic duplicates.</p><h2>All 20 scripts</h2>')
for i, t in enumerate(TOPICS):
    out.append(f'<div class="topic"><b>{i+1}. {e(t["title"])}</b> <span class="src">· source {e(t["src_note"])}</span><div class="hooks">')
    for v, lab in (('T', 'TRIAL HOOK'), ('M', 'MAIN-FEED HOOK')):
        h = t['hooks'][v]
        out.append(f'<div class="hook"><div class="tag">{lab} · card: {e(h["card"].replace("*",""))}</div>{hl(h["text"])}</div>')
    out.append('</div><ol start="1">')
    for j, (tx, _) in enumerate(t['body'], start=1):
        out.append(f'<li{" class=rv" if j == t["reveal"] else ""}>{hl(tx)}</li>')
    out.append(f'</ol><p class="src">Caption: {e(t["caption"])} · Question: {e(t["question"])}</p></div>')
out.append('<p class="src">Yellow line = the reveal (music drops for 0.8 s before it).</p></main></body></html>')
(HERE / 'preview' / 'index.html').write_text('\n'.join(out), encoding='utf-8')
print('ok', len(frames), 'frames')
