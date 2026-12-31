import json,statistics,sys,os
sys.stdout.reconfigure(encoding='utf-8')
base='D:/cluade-animations/competitor-intel/reels'
rows=[]
for h in ['psykeeu','drewbthecreator','hayleygracepoetry','quinlanwalther','rochelle.okoye']:
  g=json.load(open(f'{base}/{h}/grid.json',encoding='utf8')); m=json.load(open(f'{base}/{h}/meta.json',encoding='utf8')); t=json.load(open(f'{base}/{h}/tags.json',encoding='utf8'))
  med=statistics.median([x['views'] for x in g if x.get('views')])
  for x in g:
    sc=x['shortcode']; mm=m.get(sc,{}); tt=t.get(sc,{})
    tx=f'{base}/{h}/tx/{sc}.txt'; txt=open(tx,encoding='utf8').read().strip() if os.path.exists(tx) else ''
    rows.append(dict(h=h,sc=sc,views=x.get('views') or 0,x=(x.get('views') or 0)/med,likes=mm.get('like_count'),cm=mm.get('comment_count'),topic=tt.get('topic'),fmt=tt.get('format'),hook=tt.get('hook_type'),funnel=tt.get('funnel'),why=tt.get('why'),tx=txt,cap=(mm.get('description') or '')[:200]))
  print(h,len(g),'median',med)
print('total',len(rows))
json.dump(rows,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=0)
rows.sort(key=lambda r:-r['x'])
for i,r in enumerate(rows[:45]):
  print(f"{i+1:2} {r['h'][:10]:10} {r['views']:>9} {r['x']:6.1f}x  {r['fmt'][:18] if r['fmt'] else '':18} | {r['topic']} || {r['tx'][:110]!r}")
