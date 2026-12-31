"""Read YouTube 'most replayed' heatmaps of the studied videos and print peaks/valleys
with the caption text spoken at those moments. Read-only; writes nothing."""
import json, sys, os, glob
sys.stdout.reconfigure(encoding="utf-8")
ROOT = sys.argv[1]
def caps(path):
    if not os.path.exists(path): return []
    d = json.load(open(path, encoding='utf-8'))
    out = []
    for e in d.get('events', []):
        if 'segs' not in e: continue
        t = ''.join(s.get('utf8','') for s in e['segs']).replace('\n',' ').strip()
        if t: out.append((e['tStartMs']/1000, t))
    return out
def text_at(c, a, b):
    return ' '.join(t for s,t in c if a-1 <= s <= b+1)[:260]
def mmss(s): return f"{int(s//60)}:{int(s%60):02d}"
rows=[]
for vid in sorted(glob.glob(os.path.join(ROOT,'*'))):
    p = os.path.join(vid,'video.info.json')
    if not os.path.exists(p): continue
    i = json.load(open(p, encoding='utf-8'))
    hm = i.get('heatmap') or []
    dur = i.get('duration') or 0
    print('='*100)
    print(os.path.basename(vid), '|', i.get('channel'), '|', i.get('title'))
    print(f"views {i.get('view_count')}  subs {i.get('channel_follower_count')}  dur {mmss(dur)}  upload {i.get('upload_date')}  ratio {round((i.get('view_count') or 0)/max(1,(i.get('channel_follower_count') or 1)),2)}")
    if not hm: print('no heatmap'); continue
    v = [h['value'] for h in hm]
    n=len(v)
    # thirds averages, ignoring first 2 bins
    body=v[2:]
    def avg(a): return round(sum(a)/max(1,len(a)),3)
    t=len(body)//3
    print('start bin', round(v[0],2), ' avg 1st/2nd/3rd third', avg(body[:t]), avg(body[t:2*t]), avg(body[2*t:]), ' last bin', round(v[-1],2))
    c = caps(os.path.join(vid,'video.en.json3'))
    # local peaks after first 5% of video
    idx=[k for k in range(1,n-1) if v[k]>=v[k-1] and v[k]>=v[k+1] and hm[k]['start_time']>dur*0.05]
    idx=sorted(idx,key=lambda k:-v[k])[:4]
    for k in sorted(idx):
        a,b=hm[k]['start_time'],hm[k]['end_time']
        print(f"  PEAK {mmss(a)}-{mmss(b)} val {v[k]:.2f}: {text_at(c,a,b)}")
    low=[k for k in range(1,n-1) if v[k]<=v[k-1] and v[k]<=v[k+1] and dur*0.1<hm[k]['start_time']<dur*0.9]
    low=sorted(low,key=lambda k:v[k])[:2]
    for k in sorted(low):
        a,b=hm[k]['start_time'],hm[k]['end_time']
        print(f"  LOW  {mmss(a)}-{mmss(b)} val {v[k]:.2f}: {text_at(c,a,b)[:160]}")
