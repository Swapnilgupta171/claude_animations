"""python -B src/ghost.py [state ...] -> img/ghost/<state>_<mouth>.webp + ghost.json. Nudge sprites for the talking reels, from the untouched rig (read only)."""
import sys,json;from pathlib import Path;from multiprocessing import Pool
sys.dont_write_bytecode=True;P=Path(__file__).resolve().parents[1];OUT=P/'img'/'ghost';sys.path.insert(0,str(P.parents[1]/'mascot'/'rig'))
from rig import Rig
from PIL import Image
S=.72
# he stands on the right and is mirrored in the page, so +x here = towards the owner
ST={'tell':dict(pose='neutral',hands={'L':'none','R':'presenting'},eyes=dict(look=(.85,.05),brow=.35)),
'listen':dict(pose='neutral',eyes=dict(look=(.9,.0),brow=(.1,.4))),
'shrug':dict(pose='front',hands={'L':'shrug','R':'shrug'},eyes=dict(look=(.8,0),brow=(.6,.1),lid_u=.15)),
'up':dict(pose='curious',hands={'L':'none','R':'presenting'},eyes=dict(look=(.45,-.9),brow=.6)),
'smug':dict(pose='skeptical',eyes=dict(look=(.85,.05),brow=(.1,.7),lid_u=.18)),
'dead':dict(pose='front',hands={'L':'none','R':'none'},eyes=dict(look='viewer',brow=(-.1,-.1),lid_u=.3)),
'point':dict(pose='front',hands={'L':'none','R':'pointing'},eyes=dict(look='viewer',brow=.6))}
M=['closed','mbp','small','wide','O','teeth','fv','blink']
def one(j):
    n,m=j;s=ST[n];R=Rig(scale=S);e=dict(s['eyes'])
    if m=='blink':e['blink']=1.
    im=R.sticker(R.render_frame(s['pose'],mouth='closed' if m=='blink' else m,eyes=e,costume='plain',hands=s.get('hands'),t=0.,idle=False),width=7);f=OUT/f'_{n}_{m}.png';im.save(f);return n,m,im.getbbox()
if __name__=='__main__':
    OUT.mkdir(parents=True,exist_ok=True);pick=sys.argv[1:] or list(ST)
    with Pool(4) as p:res=p.map(one,[(n,m) for n in pick for m in M])
    jp=OUT/'ghost.json';J=json.loads(jp.read_text()) if jp.exists() else {}
    for n in pick:
        b=[q for k,m,q in res if k==n];bb=(min(q[0] for q in b)-4,min(q[1] for q in b)-4,max(q[2] for q in b)+4,max(q[3] for q in b)+4)
        for m in M:f=OUT/f'_{n}_{m}.png';Image.open(f).crop(bb).save(OUT/f'{n}_{m}.webp','WEBP',quality=90,method=5);f.unlink()
        ax,ay=Rig(scale=S).canvas_to_stage(640,1208);J[n]=dict(scale=S,w=bb[2]-bb[0],h=bb[3]-bb[1],ax=round(ax-bb[0],1),ay=round(ay-bb[1],1))
    jp.write_text(json.dumps(J,indent=1));W=Image.new('RGB',(300*len(ST),420),(200,40,40))
    for i,n in enumerate(ST):
        q=Image.open(OUT/f'{n}_wide.webp').convert('RGBA');q.thumbnail((290,410));W.paste(q,(i*300,0),q)
    W.save(P/'tmp'/'ghosts.jpg');print(J)
