"""python kit/send.py <reel> [--calm]: title + topic, video, caption to the owner's Telegram (Content OS sender, one command per item). Stops at the first item without a message ID; sent.log stops doubles."""
import subprocess,sys;from pathlib import Path
R=Path(__file__).resolve().parents[1];n=sys.argv[1];V='-calm' if '--calm' in sys.argv else '';import os;TAG=os.environ.get('TAG','');NOTE=os.environ.get('NOTE','CALM VERSION: fewer moving parts, smoother. Use this one.');S=r'D:\cluade-animations\content-os\send_telegram.py';log=R/'posts/sent.log';done=log.read_text() if log.exists() else ''
for k,a in [('head',['--text',(R/f'posts/{n}.head.txt').read_text(encoding='utf8')+('\n'+NOTE if V else '')]),('video',['--file',str(R/f'reels/{n}/{n}{V}.mp4')]),('caption',['--text',(R/f'posts/{n}.txt').read_text(encoding='utf8')])]:
    if f'{n}{V}{TAG} {k} ' in done:print(n,k,'already sent');continue
    p=subprocess.run(['python',S,*a],capture_output=True,text=True);o=(p.stdout+p.stderr).strip()[-300:];print(n,k,o,flush=True)
    if p.returncode or 'message ID' not in p.stdout:sys.exit(1)
    log.open('a').write(f'{n}{V}{TAG} {k} {o}\n')
