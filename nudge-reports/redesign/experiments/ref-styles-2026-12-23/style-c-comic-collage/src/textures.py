"""Style C: comic prints on torn paper, tear masks, and Nudge's lip-synced frames packed at 12 a second. Reads the channel files, writes only here."""
import json,io,math,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
H=Path(__file__).resolve().parents[1];X=H/'tex';R=H.parents[2];SRC=R/'shorts/format/preview1/assets';META={}
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
INK,CREAM,RED,REDD,YEL,YELD,SKY,SKYD,NAVY,NIGHT=map(hx,('#050505','#FEF2E1','#F40414','#B3020E','#FCDC04','#E2A900','#4CBCFC','#1F86C9','#123454','#0B2138'))
def noise(w,h,s,seed):
    r=np.random.default_rng(seed*97+s);return np.asarray(Image.fromarray((r.random((h//s+3,w//s+3))*255).astype('u1')).resize((w,h),Image.BICUBIC),float)/255
def tear(w,h,seed,m=34,amp=52):                 # outer sheet and printed area; the gap between them is the white torn core
    yy,xx=np.mgrid[0:h,0:w];d=np.minimum.reduce([xx,yy,w-1-xx,h-1-yy]).astype(float)
    big=noise(w,h,110,seed)*amp+noise(w,h,34,seed)*amp*.35+noise(w,h,7,seed)*9+noise(w,h,3,seed)*4
    core=14+26*np.clip(noise(w,h,60,seed+5)*1.7-.45,0,1)+noise(w,h,5,seed+6)*9
    return np.clip(d-big+m*.4,0,1),np.clip(d-big+m*.4-core,0,1)
paper=Image.open(H.parent/'style-b-paper-collage/img/b_paper_01.png').convert('L')
def crease(w,h,seed):
    rg=np.random.default_rng(seed);s=max(w/paper.width,h/paper.height)*1.2;p=paper.resize((int(paper.width*s),int(paper.height*s)));x=rg.integers(0,p.width-w+1);y=rg.integers(0,p.height-h+1)
    a=np.asarray(p.crop((x,y,x+w,y+h)),float)/255;return a/np.median(a)
def dots(im,col,r,step=22):
    d=ImageDraw.Draw(im);w,h=im.size;j=0
    for row,y in enumerate(np.arange(0,h+step,step/2)):
        for x in np.arange(step/2 if row%2 else 0,w+step,step):
            k=max(0,min(1,r(x/w,y/h)))*step*.52
            if k>1:d.ellipse((x-k,y-k,x+k,y+k),fill=col)
def rays(im,col,cx,cy,n=18):
    d=ImageDraw.Draw(im)
    for i in range(n):a=i*2*math.pi/n+.07;b=a+math.pi/n;d.polygon([(cx,cy),(cx+3000*math.cos(a),cy+3000*math.sin(a)),(cx+3000*math.cos(b),cy+3000*math.sin(b))],fill=col)
def star(d,x,y,r,c,n=4,k=.3):d.polygon([(x+(r if i%2==0 else r*k)*math.sin(i*math.pi/n),y-(r if i%2==0 else r*k)*math.cos(i*math.pi/n)) for i in range(2*n)],fill=c)
def sheet(n,w,h,bg,seed,fn):
    z=2;im=Image.new('RGB',(w*z,h*z),bg);fn(im);a=np.asarray(im.resize((w,h),Image.LANCZOS),float);o,i=tear(w,h,seed);c=crease(w,h,seed)[...,None]
    wear=((noise(w,h,2,seed)>.95)&(noise(w,h,70,seed+3)>.55))[...,None];a=np.where(wear,a*.6+np.array(CREAM)*.4,a)*(1+(c-1)*1.5);core=np.array((250,243,230))*(1+(c-1)*1.2)
    save(Image.fromarray(np.dstack([np.clip(core*(1-i[...,None])+a*i[...,None],0,255),o*255]).astype('u1')),n)
def save(im,n):im.save(X/f'{n}.png');META[n]=[im.width,im.height]
rg=np.random.default_rng(5)
sheet('s_burst',1200,1100,YEL,1,lambda m:(rays(m,YELD,1200,1000),dots(m,RED,lambda u,v:v*1.2-.72,44)))
sheet('s_burst2',1200,1100,YEL,12,lambda m:(rays(m,YELD,1300,1300,20),dots(m,YELD,lambda u,v:.5-v,44)))
sheet('s_red',1200,900,RED,2,lambda m:dots(m,REDD,lambda u,v:v*1.05-.15,40))
sheet('s_sky',1200,1000,SKY,3,lambda m:dots(m,SKYD,lambda u,v:.95-v*1.2,40))
sheet('s_skyb',1200,1000,SKYD,13,lambda m:(rays(m,SKY,1200,1100,18),dots(m,NAVY,lambda u,v:v-.45,44)))
def night(m):
    dots(m,NIGHT,lambda u,v:1-v*1.1,44);d=ImageDraw.Draw(m)
    for _ in range(46):star(d,rg.integers(60,m.width-60),rg.integers(60,m.height-60),rg.integers(12,34),CREAM if rg.random()>.3 else YEL)
sheet('s_night',1200,1100,NAVY,4,night)
def duvet(m):
    d=ImageDraw.Draw(m)
    for i in range(8):
        for j in range(6):star(d,120+i*330+(j%2)*165,120+j*230,48,YEL,4,.32)
    dots(m,REDD,lambda u,v:v*1.0-.3,40)
sheet('s_duvet',1200,620,RED,5,duvet)
def ging(m):
    d=ImageDraw.Draw(m);q=200
    for i in range(14):
        for j in range(14):
            if i%2 and j%2:d.rectangle((i*q,j*q,i*q+q,j*q+q),fill=RED)
            elif i%2 or j%2:d.rectangle((i*q,j*q,i*q+q,j*q+q),fill=hx('#F9A79D'))
sheet('s_ging',1200,1200,hx('#FFF9EC'),6,ging)
sheet('s_ink',1200,900,(24,23,24),7,lambda m:dots(m,NAVY,lambda u,v:.85-v,44))
for n,w,h,s in(('m0',1000,860,21),('m1',1000,1160,22)):
    o,i=tear(w,h,s,30,30)
    for k,a in(('o',o),('i',i)):save(Image.fromarray(np.dstack([np.full((h,w,3),255.),a*255]).astype('u1')),n+k)
for n in 'tb0 tb1 tb2 tw0 tw1 tw2 tr0 tr1 tr2 ring ring2 under bg c_photo c_len c_digi'.split():META[n]=list(Image.open(X/f'{n}.png').size)
im=Image.open(R/'mascot/gen/B-poses/09-the-reveal.png').convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((800,1000));save(im,'nudge_end')
g=json.loads((SRC/'ghosts.json').read_text());F={}
for key,z in dict(feed=1,cinema=1,who=.7,job=1.3,close=.45,bench=1,sneak=1,courier=.9).items():
    ns=sorted(int(k.rsplit('_',1)[1]) for k in g if k.rsplit('_',1)[0]==key);z=min(z,1);b=b'';L=[]
    for k in range(math.ceil(ns[0]/2.5),int(ns[-1]/2.5)+1):
        n=min(ns,key=lambda q:abs(q-k*2.5));i=Image.open(SRC/f'g/{key}_{n}.png').convert('RGBA');m=g[f'{key}_{n}'];i=i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS);q=io.BytesIO();i.save(q,'webp',quality=90,method=4);L.append([k,len(b),q.tell(),m[0]*z,m[1]*z]);b+=q.getvalue()
    (H/f'g/{key}.bin').write_bytes(b);F[key]=dict(z=z,s=g[f'{key}_{ns[0]}'][2],f=L);print(key,len(L),len(b)//1024,'KB')
(H/'src/tex.js').write_text('window.TEX='+json.dumps(META)+';window.GF='+json.dumps(F)+';')
