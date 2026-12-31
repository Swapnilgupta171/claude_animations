"""python src/captions_tg.py BATCH.json : one Telegram message with every caption of the batch as tap-to-copy text (sent once, noted in BATCH.sent.json)"""
import sys,json,html;from pathlib import Path
sys.path.insert(0,'D:/cluade-animations/content-os');from app.telegram import Telegram
B=Path(sys.argv[1]);D=json.loads(B.read_text('utf8'));L=B.with_suffix('.sent.json');S=json.loads(L.read_text()) if L.exists() else {}
if 'captions' in S:sys.exit(f"already {S['captions']}")
c=Telegram(Path('D:/cluade-animations/content-os/data'));k=c._load()
t='Captions, batch 2 (tap one to copy)\n\n'+'\n\n'.join(f'{i}. {html.escape(n)}\n<code>{html.escape(r[1])}</code>' for i,(n,r) in enumerate(zip(D['names'],D['reels']),11))
r=c._call('sendMessage',{'chat_id':k['chat_id'],'text':t,'parse_mode':'HTML'});S['captions']=r['message_id'];L.write_text(json.dumps(S));print('captions',r['message_id'],len([e for e in r.get('entities',[]) if e['type']=='code']))
