"""python kit/pack.py            -> extra papers + kit/tex.js
   python kit/pack.py short2 ... -> Nudge's lip-synced frames of that Short, 12 a second, into reels/<n>/g. Reads the originals, writes only in collage/."""
import sys,json,io,math,re,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
K=Path(__file__).resolve().parent;ROOT=K.parent;FMT=ROOT.parent/'format'
A30='--30' in sys.argv;STEP=1 if A30 else 2.5                        # --30 = every drawing (calm motion), into g30
if len(sys.argv)>1:
    for n in [a for a in sys.argv[1:] if a!='--30']:
        A=FMT/n/'assets';O=ROOT/'reels'/n/('g30' if A30 else 'g');O.mkdir(parents=True,exist_ok=True);g=json.loads((A/'ghosts.json').read_text());F={}
        for key in sorted({k.rsplit('_',1)[0] for k in g}):
            ns=sorted(int(k.rsplit('_',1)[1]) for k in g if k.rsplit('_',1)[0]==key);b=b'';L=[];w0=max(Image.open(A/f'g/{key}_{q}.png').width for q in ns[:3]);z=min(1,760/w0)
            for k in range(math.ceil(ns[0]/STEP),int(ns[-1]/STEP)+1):
                q0=min(ns,key=lambda q:abs(q-k*STEP));i=Image.open(A/f'g/{key}_{q0}.png').convert('RGBA');m=g[f'{key}_{q0}'];i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS);q=io.BytesIO();i.save(q,'webp',quality=90,method=2 if A30 else 4);L.append([k,len(b),q.tell(),m[0]*z,m[1]*z]);b+=q.getvalue()
            (O/f'{key}.bin').write_bytes(b);F[key]=dict(z=z,s=g[f'{key}_{ns[0]}'][2],f=L)
        (O.parent/('gf30.json' if A30 else 'gf.json')).write_text(json.dumps(F));print(n,{k:len(v['f']) for k,v in F.items()})
    sys.exit()
src=(ROOT.parent.parent/'experiments/ref-styles-2026-12-23/style-c-comic-collage/src/textures.py').read_text(encoding='utf8')
ns={'__file__':str(ROOT.parent.parent/'experiments/ref-styles-2026-12-23/style-c-comic-collage/src/textures.py')}
exec(src[:src.index("rg=np.random.default_rng(5)")],ns);ns['X']=K/'tex'          # the same paper recipe, saved here
sheet,dots,rays,hx=ns['sheet'],ns['dots'],ns['rays'],ns['hx']
def stripes(m):
    d=ImageDraw.Draw(m)
    for i in range(0,m.width,120):d.rectangle((i,0,i+56,m.height),fill=hx('#F1D9B4'))
    dots(m,hx('#D9B98A'),lambda u,v:v*1.0-.45,40)
sheet('s_cream',1200,1100,hx('#FEF2E1'),31,stripes)
sheet('s_kraft',1200,1100,hx('#C89A66'),32,lambda m:dots(m,hx('#945434'),lambda u,v:v*1.05-.35,40))
def grid(m):
    d=ImageDraw.Draw(m)
    for i in range(0,m.width,80):d.line((i,0,i,m.height),fill=hx('#BFE0F5'),width=5)
    for i in range(0,m.height,80):d.line((0,i,m.width,i),fill=hx('#BFE0F5'),width=5)
    d.line((250,0,250,m.height),fill=hx('#F49A9A'),width=8)
sheet('s_grid',1200,1100,hx('#FFFDF5'),33,grid)
sheet('s_orange',1200,1100,hx('#FF4007'),34,lambda m:(rays(m,hx('#D92F00'),1200,1100,18),dots(m,hx('#B3020E'),lambda u,v:v-.55,44)))
(K/'tex.js').write_text('window.TEX='+json.dumps({p.stem:list(Image.open(p).size) for p in (K/'tex').glob('*.png')})+';')
