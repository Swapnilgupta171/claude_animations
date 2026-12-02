"""Turn the newest snapshot into row arrays for the Google Sheet (Reels + Snapshots tabs)."""
import json, glob, datetime, sys
snap = sorted(glob.glob('snapshots/*.json'))[-1]
d = json.load(open(snap, encoding='utf-8'))
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
fetched = datetime.datetime.fromisoformat(d['fetched_at']).astimezone(IST).strftime('%Y-%m-%d %H:%M')
KNOWN = {  # inputs we already know: (length s, hook, script, engine, note)
 'Why Every Fight Hurts You the Most': (45.9, 'H1', 'open-loop', '3D lab', 'Meant as main post; API marks it trial'),
 'Why Nobody Checks On the Strong One': (45.7, 'H5', 'open-loop', '3D lab', 'Meant as main post; API marks it trial'),
 'Why an Empath Wins Against a Manipulator': (None, None, 'classic', '3D lab', None),
 "You weren't faking the fun.": (None, None, 'classic', '3D lab', None),
 'You were never paranoid.': (None, None, 'classic', '3D lab', None),
}
reels, snaps = [], []
for m in sorted(d['media'], key=lambda x: x['timestamp']):
    if m.get('media_product_type') != 'REELS': continue
    i = m['insights']
    title = (m.get('caption') or '').strip().split('\n')[0].strip()[:90] or '(no caption)'
    posted = datetime.datetime.strptime(m['timestamp'], '%Y-%m-%dT%H:%M:%S%z').astimezone(IST).strftime('%Y-%m-%d %H:%M')
    typ = 'Main' if m.get('is_shared_to_feed') else 'Trial'
    k = next((v for key, v in KNOWN.items() if title.startswith(key)), None)
    script = k[2] if k else 'classic'
    aw = round(i['ig_reels_avg_watch_time'] / 1000, 2); sk = round(i['reels_skip_rate'] / 100, 4); tw = round(i['ig_reels_video_view_total_time'] / 3.6e6, 1)
    row = ["'" + m['id'], title, typ, posted, None, None, i['views'], i['reach'], i['likes'], i['comments'], i['saved'], i['shares'], i.get('reposts', 0),
           aw, sk, tw, None, None, None, None, None, None,
           (k[0] if k and k[0] else None), None, (k[1] if k and k[1] else None), script, (k[3] if k and k[3] else None), (k[4] if k and k[4] else None),
           fetched, None, m['permalink']]
    reels.append(row)
    snaps.append([fetched, "'" + m['id'], title, typ, None, i['views'], i['reach'], i['likes'], i['comments'], i['saved'], i['shares'], i.get('reposts', 0), aw, sk])
json.dump({'reels': reels, 'snaps': snaps, 'fetched': fetched}, open('rows.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(reels), 'reels; fetched', fetched)
