"""Save a reels-grid pull. Usage: python save_grid.py <handle> < grid.txt
grid.txt = "SC:views,SC:views,..." (views like 6.5M, 25.5K, 8,496). First tiles are pinned."""
import sys, re, json, os
h = sys.argv[1]; s = sys.stdin.read().strip()
rows = re.findall(r'([A-Za-z0-9_-]{11}):([\d.,]*[KM]?)(?=[,;][A-Za-z0-9_-]{11}:|\s*$)', s)
def num(v):
    v = v.replace(',', '')
    if not v: return None
    return int(float(v[:-1]) * (1e6 if v[-1] == 'M' else 1e3)) if v[-1] in 'KM' else int(v)
out = [{"rank_on_grid": i + 1, "shortcode": sc, "url": f"https://www.instagram.com/reel/{sc}/", "views": num(v)} for i, (sc, v) in enumerate(rows)]
d = os.path.join(os.path.dirname(__file__), '..', 'reels', h); os.makedirs(d, exist_ok=True)
json.dump(out, open(os.path.join(d, 'grid.json'), 'w'), indent=1)
print(h, len(out), 'reels saved')
