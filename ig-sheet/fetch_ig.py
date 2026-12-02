"""Read-only: fetch every Felt Sense reel (main + trial) and its insights through the official Graph API.
Uses the token Content OS already stores; never prints it. Writes snapshots/<date>.json.
  python fetch_ig.py [--probe]   (--probe tests which extra metrics this account allows)
"""
import json, sys, urllib.request, urllib.parse, urllib.error, datetime, os
D = json.load(open(r'D:\cluade-animations\content-os\data\instagram\felt-sense.json'))
TOK, UID = D['token'], D['ig_user_id']
API = 'https://graph.facebook.com/v24.0'
CALLS = 0
def get(path, **p):
    global CALLS; CALLS += 1
    p['access_token'] = TOK
    url = path if path.startswith('http') else f"{API}/{path}?{urllib.parse.urlencode(p)}"
    try:
        with urllib.request.urlopen(url, timeout=60) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        try: b = json.loads(e.read() or b'{}')
        except Exception: b = {}
        return e.code, json.loads(json.dumps(b).replace(TOK, '***'))
BASE = ['views', 'reach', 'likes', 'comments', 'saved', 'shares', 'total_interactions', 'ig_reels_avg_watch_time', 'ig_reels_video_view_total_time']
EXTRA = ['follows', 'profile_visits', 'reels_skip_rate', 'reposts', 'crossposted_views', 'facebook_views']

media, url = [], None
s, b = get(f'{UID}/media', fields='id,caption,timestamp,media_product_type,media_type,permalink,is_shared_to_feed,like_count,comments_count', limit=50)
while True:
    if s != 200: print('media error', s, b); sys.exit(1)
    media += b.get('data', [])
    nxt = b.get('paging', {}).get('next')
    if not nxt: break
    s, b = get(nxt.replace(TOK, TOK))
print('media found:', len(media))

if '--probe' in sys.argv:
    m = next(x for x in media if x.get('media_product_type') == 'REELS')
    for k in BASE + EXTRA:
        s, b = get(f"{m['id']}/insights", metric=k)
        print(k, s, (b.get('data') or [{}])[0].get('values', [{}])[0].get('value') if s == 200 else b.get('error', {}).get('message', '')[:110])
    sys.exit()

extra_ok = [k for k in sys.argv[1:] if not k.startswith('-')]
for m in media:
    s, b = get(f"{m['id']}/insights", metric=','.join(BASE + extra_ok))
    m['insights'] = {x['name']: x['values'][0]['value'] for x in b.get('data', [])} if s == 200 else {'error': b.get('error', {}).get('message', '')[:200]}
out = {'fetched_at': datetime.datetime.now().astimezone().isoformat(timespec='seconds'), 'calls': CALLS, 'media': media}
fn = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snapshots', datetime.datetime.now().strftime('%Y-%m-%d_%H%M') + '.json')
json.dump(out, open(fn, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('saved', fn, 'api calls', CALLS)
