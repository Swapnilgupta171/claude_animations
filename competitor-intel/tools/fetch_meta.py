"""Add caption/likes/comments/date/duration to every reel in reels/<h>/grid.json -> meta.json.
Resumable. Polite pacing. Usage: python fetch_meta.py h1 h2 ..."""
import sys, json, os, time, random
import yt_dlp
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reels')
opts = {'quiet': True, 'skip_download': True, 'no_warnings': True}
for h in sys.argv[1:]:
    grid = json.load(open(os.path.join(R, h, 'grid.json')))
    mp = os.path.join(R, h, 'meta.json')
    meta = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else {}
    fails = 0
    with yt_dlp.YoutubeDL(opts) as y:
        for g in grid:
            sc = g['shortcode']
            if sc in meta and 'error' not in meta[sc]: continue
            try:
                i = y.extract_info(g['url'], download=False)
                meta[sc] = {k: i.get(k) for k in ('description', 'like_count', 'comment_count', 'timestamp', 'duration', 'uploader_id', 'channel')}
                fails = 0
            except Exception as e:
                meta[sc] = {'error': str(e)[:200]}; fails += 1
            json.dump(meta, open(mp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
            if fails >= 8:
                print(h, 'too many failures, stopping this creator', flush=True); break
            time.sleep(random.uniform(3, 7))
    ok = sum(1 for v in meta.values() if 'error' not in v)
    print(h, 'meta ok', ok, '/', len(grid), flush=True)
