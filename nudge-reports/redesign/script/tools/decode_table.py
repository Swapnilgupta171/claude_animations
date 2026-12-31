"""Join each competitor decode.md JSON with meta.json; print a table. Read-only."""
import json,glob,re,sys,os
sys.stdout.reconfigure(encoding='utf-8')
def sec(s):
    m=re.match(r'(\d+):(\d+)',str(s or ''))
    return int(m.group(1))*60+int(m.group(2)) if m else None
rows=[]
for d in glob.glob(sys.argv[1]+'/*/*/decode.md'):
    t=open(d,encoding='utf-8').read()
    m=re.search(r'```json\s*(\{.*?\})\s*```',t,re.S)
    if not m: continue
    try: j=json.loads(m.group(1))
    except Exception as e: continue
    meta=json.load(open(os.path.join(os.path.dirname(d),'meta.json'),encoding='utf-8'))
    dur=meta['seconds']; tc=sec(j.get('title_confirmed_at')); po=sec(j.get('payoff_at'))
    rows.append(dict(ch=meta['channel_slug'][:14],title=meta['title'][:52],age=meta['age_days'],mult=meta.get('outlier_vs_median'),
      dur=round(dur/60,1),wpm=meta.get('wpm'),q=meta.get('questions'),you=meta.get('you_per_100w'),
      hook=j.get('hook_formula'),tc=tc,po_pct=round(100*po/dur) if po else None,loops=j.get('open_loops'),
      rdpm=j.get('retention_devices_per_min'),end=j.get('ending_type'),logic=j.get('score_logic_10'),struct=j.get('structure','')[:90]))
rows.sort(key=lambda r:-(r['mult'] or 0))
for r in rows:
    print(f"{r['mult'] or 0:6.2f}x age{r['age']:>4} {r['dur']:5}m wpm{r['wpm']} q{r['q']} you{r['you']} | hook {r['hook']} | titleConf {r['tc']}s | payoff {r['po_pct']}% | loops {r['loops']} rdpm {r['rdpm']} | end {r['end']} | logic {r['logic']} | {r['ch']} | {r['title']}\n      {r['struct']}")
import statistics as st
old=[r for r in rows if r['age']>=7 and r['mult']]
top=[r for r in old if r['mult']>=2]; rest=[r for r in old if r['mult']<1]
def med(a,k):
    v=[x[k] for x in a if isinstance(x[k],(int,float))]
    return round(st.median(v),2) if v else None
for k in ['rdpm','loops','tc','po_pct','wpm','q','you','dur','logic']:
    print(k,'top(>=2x, n=%d)'%len(top),med(top,k),' below-median(<1x, n=%d)'%len(rest),med(rest,k))
from collections import Counter
print('hooks top',Counter(r['hook'] for r in top)); print('hooks rest',Counter(r['hook'] for r in rest))
print('end top',Counter(r['end'] for r in top)); print('end rest',Counter(r['end'] for r in rest))
