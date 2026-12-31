"""Write reels/<h>/tag_input.md: one compact block per reel (views, x median, caption start, transcript start)
for a tagging agent to read. Usage: python make_tag_input.py h1 h2 ..."""
import json, os, sys, statistics
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reels')

def words(d, sc, n):
    for sub in ('tx', 'top'):
        p = os.path.join(d, sub, sc + '.txt')
        if os.path.exists(p):
            L = open(p, encoding='utf-8').read().splitlines()
            t = ' '.join(l.split('] ', 1)[-1] for l in L[1:])
            dur = L[0].split('dur=')[-1] if L else '?'
            return (t[:n] + ('…' if len(t) > n else '')) or '(no speech)', dur
    return '(no transcript)', '?'

for h in sys.argv[1:]:
    d = os.path.join(R, h)
    grid = json.load(open(os.path.join(d, 'grid.json'), encoding='utf-8'))
    meta = json.load(open(os.path.join(d, 'meta.json'), encoding='utf-8')) if os.path.exists(os.path.join(d, 'meta.json')) else {}
    med = statistics.median([g['views'] for g in grid if g.get('views')])
    out = [f"# {h}: {len(grid)} reels, median views {med:,.0f}\n"]
    for g in grid:
        sc, v = g['shortcode'], g.get('views')
        cap = (meta.get(sc, {}).get('description') or '').replace('\n', ' ')[:220]
        t, dur = words(d, sc, 700)
        x = f"{v / med:.1f}x" if v else '?'
        out.append(f"## {sc} | views {v or '?'} ({x}) | {dur}\nCAPTION: {cap}\nSPOKEN: {t}\n")
    open(os.path.join(d, 'tag_input.md'), 'w', encoding='utf-8').write('\n'.join(out))
    print(h, len(grid), 'reels ->', os.path.join(d, 'tag_input.md'))
