"""python src/to_telegram.py BATCH.json : sends the batch to the owner's linked Telegram chat (Content OS connection). BATCH.json = {"text":"schedule","reels":[["r01.mp4","caption"],...]}
Keeps BATCH.sent.json so a rerun never sends the same item twice. An item with an unclear result is marked '?' and is not retried."""
import sys,json;from pathlib import Path
sys.path.insert(0,'D:/cluade-animations/content-os');from app.telegram import Telegram,TelegramError
B=Path(sys.argv[1]);D=json.loads(B.read_text('utf8'));L=B.with_suffix('.sent.json');S=json.loads(L.read_text()) if L.exists() else {}
c=Telegram(Path('D:/cluade-animations/content-os/data'));k=c._load()
if not k.get('token') or not k.get('chat_id'):sys.exit('Telegram is not linked')
F={'chat_id':k['chat_id']};O=Path(__file__).resolve().parents[1]/'out'
def go(n,f):
    if n in S:print(n,'already',S[n]);return
    try:r=f();S[n]=r['message_id']
    except TelegramError as e:print(n,'FAILED',e,flush=True);return
    except Exception as e:S[n]='?';print(n,'UNCLEAR',type(e).__name__,flush=True)
    L.write_text(json.dumps(S));print(n,S[n],flush=True)
if D.get('text'):go('text',lambda:c._call('sendMessage',{**F,'text':D['text']}))
for f,cap in D['reels']:go(f,lambda:c._send_file('sendVideo','video',O/f,{**F,'supports_streaming':'true','caption':cap}))
